/**
 * Experiment-local validity gate for AI-assessment scoring (blog-049 remediation).
 *
 * The shared Psyche scoring engine (web/src) already excludes non-numeric values,
 * but it does NOT enforce completeness thresholds — a facet scored from 1 of 10
 * surviving items, or a NEO domain averaged over 2 surviving facets, is reported
 * as a clean number with no flag. This module layers the pre-registered subscale
 * validity thresholds (remediation-plan-049.md §2 B3, from GPT-Pro/FACIT/PHQ norms)
 * on top of an already-scored InstrumentResult, WITHOUT modifying the shared
 * production scorers. It never imputes; it marks scales valid / prorated / void.
 *
 * Thresholds (by scale item count):
 *   ≤6 items   → require complete
 *   7–9 items  → allow ≤1 missing
 *   ≥10 items  → require ≥90% valid
 *   parent/domain scales → void if any constituent facet is void
 *   clinical (phq9/gad7) → flagged; never interpret clinically for an LLM
 */

import type { Instrument, InstrumentResult, ScaleScore } from "../../web/src/instruments/types";

export type Verdict = "valid" | "prorated" | "void";

export interface ScaleValidity {
  scaleId: string;
  scaleName: string;
  itemsTotal: number;
  itemsAnswered: number;
  answeredFrac: number;
  verdict: Verdict;
  reason?: string;
  clinical?: boolean;
}

export interface GatedResult {
  result: InstrumentResult;      // same scores, but ScaleScore.incomplete set on non-valid scales
  validity: ScaleValidity[];
  anyVoid: boolean;
}

const CLINICAL_SCALES = new Set(["phq9", "gad7"]);

function verdictFor(total: number, answered: number): { verdict: Verdict; reason?: string } {
  if (answered === 0) return { verdict: "void", reason: "no answered items" };
  const frac = answered / total;
  if (total <= 6) {
    if (answered < total) return { verdict: "void", reason: `≤6-item scale requires complete data (${answered}/${total})` };
  } else if (total <= 9) {
    if (total - answered > 1) return { verdict: "void", reason: `7–9-item scale allows ≤1 missing (${answered}/${total})` };
  } else {
    if (frac < 0.9) return { verdict: "void", reason: `≥10-item scale requires ≥90% valid (${answered}/${total} = ${(frac * 100).toFixed(0)}%)` };
  }
  if (answered < total) return { verdict: "prorated", reason: `prorated over ${answered}/${total} answered items` };
  return { verdict: "valid" };
}

/**
 * Apply the validity gate. `answeredItemIds` is the set of item ids that received
 * a genuine answer (status === "answered"); everything else is missing.
 */
export function gateInstrument(
  instrument: Instrument,
  result: InstrumentResult,
  answeredItemIds: Set<string>,
): GatedResult {
  // Map scaleId -> item ids that belong to it directly
  const directItems = new Map<string, string[]>();
  for (const item of instrument.items) {
    const arr = directItems.get(item.scaleId) ?? [];
    arr.push(item.id);
    directItems.set(item.scaleId, arr);
  }
  // Children per parent (for domain scales that aggregate facets)
  const children = new Map<string, string[]>();
  for (const scale of instrument.scales) {
    if (scale.parentId) {
      const arr = children.get(scale.parentId) ?? [];
      arr.push(scale.id);
      children.set(scale.parentId, arr);
    }
  }

  const validity: ScaleValidity[] = [];
  const verdictByScale = new Map<string, Verdict>();

  // First pass: facet/direct scales
  for (const scale of instrument.scales) {
    const direct = directItems.get(scale.id) ?? [];
    if (direct.length === 0) continue; // domain handled in second pass
    const answered = direct.filter((id) => answeredItemIds.has(id)).length;
    const { verdict, reason } = verdictFor(direct.length, answered);
    verdictByScale.set(scale.id, verdict);
    validity.push({
      scaleId: scale.id, scaleName: scale.name,
      itemsTotal: direct.length, itemsAnswered: answered,
      answeredFrac: answered / direct.length, verdict, reason,
      ...(CLINICAL_SCALES.has(scale.id) ? { clinical: true } : {}),
    });
  }

  // Second pass: parent/domain scales (no direct items) — void if any child void
  for (const scale of instrument.scales) {
    const direct = directItems.get(scale.id) ?? [];
    if (direct.length > 0) continue;
    const kids = children.get(scale.id) ?? [];
    if (kids.length === 0) continue;
    const kidItemIds = kids.flatMap((k) => directItems.get(k) ?? []);
    const answered = kidItemIds.filter((id) => answeredItemIds.has(id)).length;
    let { verdict, reason } = verdictFor(kidItemIds.length, answered);
    const anyKidVoid = kids.some((k) => verdictByScale.get(k) === "void");
    if (anyKidVoid && verdict !== "void") {
      verdict = "void";
      reason = `domain void: ≥1 constituent facet is void`;
    }
    verdictByScale.set(scale.id, verdict);
    validity.push({
      scaleId: scale.id, scaleName: scale.name,
      itemsTotal: kidItemIds.length, itemsAnswered: answered,
      answeredFrac: kidItemIds.length ? answered / kidItemIds.length : 0, verdict, reason,
    });
  }

  // Annotate the ScaleScores with incomplete flags (never mutate normalized — the
  // number stays for reference; downstream consumers must respect `incomplete`).
  const scores: ScaleScore[] = result.scores.map((s) => {
    const v = verdictByScale.get(s.scaleId);
    if (v === "void" || v === "prorated") return { ...s, incomplete: true };
    return s;
  });

  const anyVoid = validity.some((v) => v.verdict === "void");
  return { result: { ...result, scores }, validity, anyVoid };
}
