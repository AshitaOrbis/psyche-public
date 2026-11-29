"""Corpus manager: ingestion, statistics, and sampling."""

from __future__ import annotations

import importlib
import importlib.util
import random
from collections import defaultdict
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, timezone
from functools import cache
from pathlib import Path

import orjson

from .types import CorpusStats, SourceStats, TextSample
from .chatgpt import parse_chatgpt
from .claude_ai import parse_claude_ai
from .sms import parse_sms
from .academic import parse_academic
from .voice_clone import parse_voice_clone


# Default data directory (relative to project root)
DEFAULT_DATA_DIR = Path(__file__).parent.parent.parent.parent / "data" / "raw"


# A private source is registered only on a machine that holds it, by an optional module beside this
# one that is never published; the public code names none of them. Absent, the tool reads only the
# sources below.
PRIVATE_SOURCES_MODULE = f"{__package__}.private_sources"


@dataclass(frozen=True)
class PrivateSource:
    """One private source: read only by explicit ingestion, never through ALL_SOURCES.

    ingest(export_dir, gap_seconds) reads the exports in place and returns samples in time order;
    exports_problem(export_dir) returns the refusal line when there is nothing to read there, else
    None; label names the source in messages; method is the provenance method. ai_conversation puts
    its samples in sample_corpus's AI-conversation group.
    """

    label: str
    ingest: Callable[[Path, int], list[TextSample]]
    default_export_dir: Callable[[], Path]
    exports_problem: Callable[[Path], str | None]
    default_gap_seconds: int
    method: str
    ai_conversation: bool = False


@cache
def private_sources() -> dict[str, PrivateSource]:
    """{name: PrivateSource} from the registration module, or {} where it is absent.

    Only absence reads as "no private sources": a registration module that is present but fails
    to import raises, so a broken registration is never mistaken for a machine without one.
    """
    if importlib.util.find_spec(PRIVATE_SOURCES_MODULE) is None:
        return {}
    return dict(importlib.import_module(PRIVATE_SOURCES_MODULE).SOURCES)


# The blog pipeline's credential redactor, the module `psyche ingest` also loads (cli.py). Imported
# from its file rather than vendored, so a class added to its SECRET_PATTERNS applies here too.
# PSYCHE_REDACTOR points at any module that exposes redact_secrets(text, counts) when the repo
# sits elsewhere.
DEFAULT_REDACTOR = (
    Path(__file__).parent.parent.parent.parent.parent
    / "applications" / "ashitaorbis" / "blogger" / "scripts" / "ingest" / "redact.py"
)


# Passes load_redactor's redact makes before it refuses text that has not settled (PLAN row 467).
MAX_REDACTION_PASSES = 8


def load_redactor():
    """Return redact(text, counts): the redactor module's redact_secrets run until it settles.

    Raises without a redactor.

    2026-10-02 (PLAN row 467): every derived corpus is written and read through save_samples and
    load_samples, so a re-derive from any stage (ingest, sample, analyze) cannot carry a
    credential-shaped value forward, including out of an intermediate written before redaction
    existed. Raising is the only safe default: a write that silently skipped redaction would look
    identical to one that ran it.
    """
    import importlib.util
    import os

    path = Path(os.environ.get("PSYCHE_REDACTOR") or DEFAULT_REDACTOR)
    if not path.is_file():
        raise RuntimeError(
            f"No secret redactor at {path}; refusing to pass corpus text on unredacted. "
            "Set PSYCHE_REDACTOR to a module exposing redact_secrets(text, counts)."
        )
    spec = importlib.util.spec_from_file_location("psyche_corpus_redact", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    once = module.redact_secrets

    def redact(text: str, counts: dict[str, int] | None = None) -> str:
        # One pass is not enough: a replacement can give a neighbouring shape the word boundary an
        # earlier pattern needed (a Cloudflare value run straight into a GitHub token), so redact
        # until a pass changes nothing. Markers are never re-matched, so each changing pass removes
        # secret characters and the loop ends; a value that has not settled by the bound is refused.
        for _ in range(MAX_REDACTION_PASSES):
            out = once(text, counts)
            if out == text:
                return out
            text = out
        raise RuntimeError(f"redaction did not settle in {MAX_REDACTION_PASSES} passes; refusing to pass text on")

    return redact



def redact_samples(samples: list[TextSample], counts: dict[str, int] | None = None) -> list[TextSample]:
    """Return samples with credential-shaped strings in text and id replaced by redactor markers.

    text and id are the only fields that carry raw-derived strings. A sample with nothing to
    redact comes back as the same object, so clean data passes through unchanged; word_count
    stays valid because each match is a whitespace-free run replaced by a whitespace-free marker.
    counts, if given, accumulates {class label: n}. A matched value is never printed.
    """
    redact = load_redactor()
    out: list[TextSample] = []
    for s in samples:
        text, sid = redact(s.text, counts), redact(s.id, counts)
        out.append(s if (text, sid) == (s.text, s.id) else s.model_copy(update={"text": text, "id": sid}))
    return out


def ingest_source(
    source: str, data_dir: Path = DEFAULT_DATA_DIR, *,
    export_dir: Path | None = None, gap_seconds: int | None = None,
) -> list[TextSample]:
    """Ingest a single source. export_dir and gap_seconds apply only to a private source."""
    match source:
        case "chatgpt":
            path = data_dir / "chatgpt" / "conversations.json"
            return parse_chatgpt(path) if path.exists() else []
        case "claude_ai":
            path = data_dir / "claude-ai" / "conversations.json"
            return parse_claude_ai(path) if path.exists() else []
        case "sms":
            # Combined: old_phone (2015-2019) + sms_full (2019-2026)
            # Dedup overlap: old_phone messages before 2019-10-06 only
            samples: list[TextSample] = []
            old_phone = data_dir / "sms_old_phone.jsonl"
            if old_phone.exists():
                cutoff = datetime(2019, 10, 6, tzinfo=timezone.utc)
                samples.extend(parse_voice_clone(old_phone, "sms", before=cutoff))
            sms_full = data_dir / "sms_full.jsonl"
            if sms_full.exists():
                samples.extend(parse_voice_clone(sms_full, "sms"))
            return samples
        case "messenger":
            path = data_dir / "messenger.jsonl"
            return parse_voice_clone(path, "messenger") if path.exists() else []
        case "academic":
            path = data_dir / "academic"
            return parse_academic(path) if path.is_dir() else []
        case _:
            private = private_sources().get(source)
            if private is None:
                raise ValueError(f"Unknown source: {source}")
            exports = export_dir if export_dir is not None else private.default_export_dir()
            gap = gap_seconds if gap_seconds is not None else private.default_gap_seconds
            return private.ingest(exports, gap)


# A private source is ingested explicitly, never through the shared all-source corpus.
ALL_SOURCES = ["chatgpt", "claude_ai", "sms", "messenger", "academic"]


def ingest_all(data_dir: Path = DEFAULT_DATA_DIR) -> list[TextSample]:
    """Ingest all sources."""
    samples: list[TextSample] = []
    for source in ALL_SOURCES:
        samples.extend(ingest_source(source, data_dir))
    return samples


def compute_stats(samples: list[TextSample]) -> CorpusStats:
    """Compute corpus statistics."""
    stats = CorpusStats()
    by_source: dict[str, SourceStats] = defaultdict(SourceStats)

    for s in samples:
        stats.total_samples += 1
        stats.total_words += s.word_count

        src = by_source[s.source]
        src.samples += 1
        src.words += s.word_count

        if s.author == "self":
            src.self_words += s.word_count
        else:
            src.other_words += s.word_count

        if s.timestamp:
            if src.earliest is None or s.timestamp < src.earliest:
                src.earliest = s.timestamp
            if src.latest is None or s.timestamp > src.latest:
                src.latest = s.timestamp

    stats.by_source = dict(by_source)
    return stats


def sample_corpus(
    samples: list[TextSample],
    target_words: int = 50_000,
    seed: int = 42,
) -> list[TextSample]:
    """Diversity-sample corpus to target word count.

    Strategy:
    - Include ALL academic writing and Facebook (high signal, low volume)
    - Include ALL SMS from self (personal, authentic)
    - Diversity-sample AI conversation turns to fill remaining budget
      (stratified by source, preferring longer messages)
    """
    rng = random.Random(seed)

    # Priority 1: All high-signal sources
    priority_sources = {"academic", "facebook"}
    priority = [s for s in samples if s.source in priority_sources]
    priority_self_sms = [s for s in samples if s.source == "sms" and s.author == "self"]

    selected = priority + priority_self_sms
    used_words = sum(s.word_count for s in selected)

    # Priority 2: AI conversations (diversity-sampled)
    ai_sources = {"chatgpt", "claude_ai"} | {
        name for name, private in private_sources().items() if private.ai_conversation
    }
    ai_samples = [
        s for s in samples
        if s.source in ai_sources and s.author == "self"
    ]

    # Filter debugging noise: skip very short messages and code-heavy messages
    ai_filtered = [
        s for s in ai_samples
        if s.word_count >= 10 and _code_ratio(s.text) < 0.5
    ]

    # Sort by word count descending (prefer substantive messages)
    ai_filtered.sort(key=lambda s: s.word_count, reverse=True)

    remaining_budget = target_words - used_words
    if remaining_budget > 0 and ai_filtered:
        # Stratify by source
        by_source: dict[str, list[TextSample]] = defaultdict(list)
        for s in ai_filtered:
            by_source[s.source].append(s)

        # Round-robin sample from each source
        source_lists = list(by_source.values())
        rng.shuffle(source_lists)
        idx = [0] * len(source_lists)

        while remaining_budget > 0:
            added = False
            for i, sl in enumerate(source_lists):
                if idx[i] >= len(sl):
                    continue
                sample = sl[idx[i]]
                if sample.word_count <= remaining_budget:
                    selected.append(sample)
                    remaining_budget -= sample.word_count
                    added = True
                idx[i] += 1
            if not added:
                break

    return selected


def _code_ratio(text: str) -> float:
    """Estimate ratio of code-like content in text."""
    lines = text.split("\n")
    if not lines:
        return 0.0
    code_indicators = sum(
        1 for line in lines
        if any(
            marker in line
            for marker in ["```", "import ", "def ", "class ", "function ", "const ", "let ", "var ", "=>", "//", "/*"]
        )
    )
    return code_indicators / len(lines)


def save_samples(samples: list[TextSample], path: Path) -> None:
    """Save samples to JSONL, credential-redacted. Without a redactor it raises before writing."""
    samples = redact_samples(samples)
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as f:
        for s in samples:
            f.write(orjson.dumps(s.model_dump(mode="json")) + b"\n")


def load_samples(path: Path) -> list[TextSample]:
    """Load samples from JSONL, credential-redacted. Without a redactor it raises."""
    samples: list[TextSample] = []
    with open(path, "rb") as f:
        for line in f:
            if line.strip():
                samples.append(TextSample.model_validate_json(line))
    # Redacted on the way in as well: an intermediate written before redaction existed must not
    # carry a credential-shaped value into the next stage.
    return redact_samples(samples)
