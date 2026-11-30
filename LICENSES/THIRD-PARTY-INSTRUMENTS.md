# Third-Party Psychometric Instruments — Item-Text Notice

This repository (Psyche) is released under the MIT License (see [`/LICENSE`](../LICENSE)).
The MIT grant covers the **original code and original content** authored for this
project — the scoring engine, adaptive-testing controller, the web app, the
analysis pipeline, configuration, documentation, and any original prose.

The MIT grant does **NOT** cover the **verbatim item text** (the actual question
wording / statements presented to respondents) of the third-party psychometric
instruments reproduced in this repository where that item text is the
copyrighted work of its original author or publisher. That item text is
**carved out** of the MIT License and is included here **for non-commercial
research and educational use only, under each instrument's own terms**, with
attribution to the original authors.

This repository does **not** grant — and cannot grant — any right to
redistribute, sublicense, relicense, or make commercial use of the restricted
instrument item text listed below. Those rights remain with the respective
copyright holders. **No representation is made that permission to redistribute
the restricted item text has been obtained.** If you intend to use any restricted
instrument beyond non-commercial research/education, or to redistribute its item
text, you must obtain permission directly from the rights holder or consult the
cited source for its terms. The maintainer may seek formal permission from the
respective rights holders in the future; until such permission is documented
here, treat every restricted item as "research/educational use only;
redistribution rights are not granted by this repository."

Conservative classification policy: an instrument is listed as **FREE** only
where its item text is in the public domain, has an explicit public-domain
dedication, or is released under a license that permits redistribution
(e.g. IPIP items, or a Creative Commons license). Where item text is
author/publisher copyrighted and there is no explicit public-domain dedication
or redistribution-permitting license — even where non-commercial research use is
commonly permitted — it is conservatively listed as **RESTRICTED**. Where the
source or the terms of an instrument's item text were not identified, it is
also listed as **RESTRICTED**, conservatively, and its row claims neither a
copyright nor a research-use permission for that text.

Where the original article/scale is identified by its DOI or author page, that
citation is the authoritative source for the instrument's actual terms; the
"License status" column below is a good-faith, conservative summary, not legal
advice.

Where the repository reproduces a **public-domain reconstruction** of a
proprietary construct (for example, the IPIP representation of the Big Five rather than the
proprietary NEO-PI-R item text), the public-domain reconstruction is what ships
here, and it is classified FREE.

---

## Instruments whose item text is public domain or under its source's own redistribution-permitting license (FREE)

The verbatim item text for these instruments is in the public domain or is
released by its source under that source's own redistribution-permitting
license (CC BY for the English IE-4). It is **not** relicensed under this
repository's MIT License: each source's own terms govern its item text,
including any attribution requirement. Where a row names an item whose source
was not identified, that item is outside this statement. Attribution to the
original authors is still expected as a matter of scholarly practice.

| Instrument | File(s) | Author(s) | License status of item text |
|------------|---------|-----------|------------------------------|
| IPIP-NEO-60 / 120 / 300 (Big Five) | `web/src/instruments/ipip-neo-60.ts`, `ipip-neo-120.ts`, `ipip-neo-300.ts` | Goldberg (IPIP); 120-item form via Johnson; 60-item via Maples-Keller et al. (2019). 60-item data sourced from the MIT-licensed npm package `b5-johnson-120-ipip-neo-pi-r`. | Public domain (IPIP items, ipip.ori.org) |
| PHQ-9 + GAD-7 | `web/src/instruments/phq9-gad7.ts` | Kroenke, Spitzer & Williams (2001); Spitzer et al. (2006); developed with an educational grant from Pfizer | Free to reproduce/distribute without permission (released by Pfizer without copyright restriction) |
| IE-4 Locus of Control | `web/src/instruments/loc-ie4.ts` | Kovaleva, Beierlein, Kemper & Rammstedt (2012), including its English adaptation; validation: Nießen, Schmidt, Groskurth, Rammstedt & Lechner (2022); GESIS | CC BY: all four of the file's items are the English wording published in Nießen et al. (2022), *PLOS ONE*, doi:10.1371/journal.pone.0271289 (its Table 1), an open-access article under the Creative Commons Attribution License. The German original (Kovaleva et al., 2012) is offered for non-commercial research only and is not the wording used here |

---

## Instruments whose item text is NOT covered by this repository's MIT License (RESTRICTED)

The verbatim item text for these instruments is the copyrighted work of its
original author(s) or publisher(s). It is **carved out of the MIT License** and
is included here for **non-commercial research and educational use only, under
the instrument's own terms**. **This repository grants no redistribution,
sublicensing, relicensing, or commercial-use rights for this item text**, and
asserts no permission beyond what each cited source provides. For any other use,
obtain permission from the rights holder or see the cited source. Rows whose
source or terms were not identified say so and are listed here conservatively:
for them this section claims neither a copyright nor a research-use permission.

| Instrument | File | Author(s) / rights holder | License status of item text |
|------------|------|---------------------------|------------------------------|
| Cognitive Reflection Test (CRT-7) | `web/src/instruments/crt-7.ts` | Toplak, West & Stanovich (2014); Frederick (2005) | Author/publisher copyright; no redistribution grant. Research/educational use; redistribution rights not granted by this repository — see Toplak et al. (2014), *Thinking & Reasoning* 20(2):219–243 |
| Need for Cognition Scale (NCS-18) | `web/src/instruments/ncs-18.ts` | Cacioppo, Petty & Kao (1984) | Author/publisher copyright; no redistribution grant. Research/educational use; redistribution rights not granted by this repository — see the original article |
| Short Dark Triad (SD3) | `web/src/instruments/sd3.ts` | Jones & Paulhus (2014) | Author/publisher copyright; no redistribution grant. Research/educational use; redistribution rights not granted by this repository — see Jones & Paulhus (2014), *Assessment* |
| Experiences in Close Relationships—Revised (ECR-R) | `web/src/instruments/ecr-r.ts` | Fraley, Waller & Brennan (2000) | Author copyright (items posted for use/copying on the author's page, but no public-domain or redistribution grant). Research/educational use; redistribution rights not granted by this repository — see labs.psychology.illinois.edu/~rcfraley/measures/ecrr.htm |
| Emotion Regulation Questionnaire (ERQ-10) | `web/src/instruments/erq-10.ts` | Gross & John (2003) | Author copyright; research use commonly permitted but no redistribution grant. Redistribution rights not granted by this repository — see the Stanford Psychophysiology Lab / original article |
| Interpersonal Reactivity Index (IRI-28) | `web/src/instruments/iri-28.ts` | Davis (1980, 1983) | Author copyright; no public-domain or redistribution grant. Research/educational use; redistribution rights not granted by this repository — see eckerd.edu/psychology/iri |
| Self-Monitoring Scale (18-item revised) | `web/src/instruments/self-monitoring-18.ts` | Snyder & Gangestad (1986) | Author/publisher copyright; no redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Self-Monitoring Scale (Snyder original, 25-item) | `web/src/instruments/snyder-sm-25.ts` | Snyder (1974) | Author/publisher copyright; no redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Levenson IPC Locus of Control (24-item) | `web/src/instruments/levenson-ipc-24.ts` | Levenson (1981) | Author copyright; permission-required per several sources. Research/educational use; redistribution rights not granted by this repository |
| Short Grit Scale (Grit-S) | `web/src/instruments/grit-s.ts` | Duckworth & Quinn (2009) | Author copyright (Duckworth Lab): free for non-commercial research/education, reproduction in books/commercial outlets and commercial use prohibited. Redistribution rights not granted by this repository — see angeladuckworth.com |
| Original Grit Scale (Grit-O) | `web/src/instruments/grit-o.ts` | Duckworth, Peterson, Matthews & Kelly (2007) | Author copyright (Duckworth Lab): free for non-commercial research/education only; reproduction/commercial use prohibited. Redistribution rights not granted by this repository — see angeladuckworth.com |
| Basic Psychological Need Satisfaction (BPNS-9) | `web/src/instruments/bpns-9.ts` | Deci & Ryan; Center for Self-Determination Theory | Copyright SDT center; academic use permitted, commercial permission required; no redistribution grant. Redistribution rights not granted by this repository — see selfdeterminationtheory.org |
| Basic Psychological Need Satisfaction & Frustration (BPNSFS-21) | `web/src/instruments/bpns-21.ts` | Chen et al. (2015); Center for Self-Determination Theory | Copyright SDT center; academic use permitted, commercial permission required; no redistribution grant. Redistribution rights not granted by this repository — see selfdeterminationtheory.org |
| Acceptance and Action Questionnaire II (AAQ-II) | `web/src/instruments/aaq-ii.ts` | Bond, Hayes et al. (2011) | Author/publisher copyright; research/client use permitted, commercial use requires permission; no redistribution grant. Redistribution rights not granted by this repository — see contextualscience.org |
| Implicit Theories of Intelligence Scale (Dweck ITIS) | `web/src/instruments/dweck-itis.ts` | Dweck (1999) | © Carol Dweck; no public-domain or redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Curiosity and Exploration Inventory II (CEI-II) | `web/src/instruments/cei-ii.ts` | Kashdan, Gallagher, Silvia et al. (2009) | Author/publisher copyright; no explicit redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Actively Open-Minded Thinking Scale (AOT-13) | `web/src/instruments/aot-13.ts` | Haran, Ritov & Mellers (2013); Stanovich & West | Author/publisher copyright; no explicit redistribution grant for the items as reproduced here. Research/educational use; redistribution rights not granted by this repository |
| Intolerance of Uncertainty Scale — Short Form (IUS-12) | `web/src/instruments/ius-12.ts` | Carleton, Norton & Asmundson (2007) | Author/publisher copyright; no redistribution grant identified. Research/educational use; redistribution rights not granted by this repository |
| Self-Compassion Scale (SCS-26) | `web/src/instruments/scs-26.ts` | Neff (2003) | Author copyright; broad permission to use, but no explicit redistribution/sublicensing license. Research/educational use; redistribution rights not granted by this repository — see self-compassion.org |
| Frost Multidimensional Perfectionism Scale (Frost MPS) | `web/src/instruments/frost-mps.ts` | Frost, Marten, Lahart & Rosenblate (1990) | Author/publisher copyright; no public-domain or redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Mindful Attention Awareness Scale (MAAS) | `web/src/instruments/maas.ts` | Brown & Ryan (2003) | Author/APA copyright; no open redistribution license. Research/educational use; redistribution rights not granted by this repository |
| Authenticity Scale | `web/src/instruments/authenticity.ts` | Wood, Linley, Maltby, Baliousis & Joseph (2008) | Author/APA copyright; no public-domain or redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Self-Control Scale (Tangney SCS, 36-item) | `web/src/instruments/tangney-scs.ts` | Tangney, Baumeister & Boone (2004) | Author/publisher copyright; no explicit redistribution grant. Research/educational use; redistribution rights not granted by this repository |
| Maximization Scale (MS-13) | `web/src/instruments/maximization.ts` | Schwartz et al. (2002); short form Nenkov et al. (2008) | Author/publisher copyright; research availability is not a redistribution license. Research/educational use; redistribution rights not granted by this repository |
| Zimbardo Time Perspective Inventory (ZTPI) | `web/src/instruments/ztpi.ts` | Zimbardo & Boyd (1999) | © 1999 Zimbardo & Boyd, all rights reserved; online test access is not redistribution permission. Research/educational use; redistribution rights not granted by this repository |
| Satisfaction With Life Scale (SWLS) | `web/src/instruments/swls.ts` | Diener, Emmons, Larsen & Griffin (1985) | Author copyright: "The scale is copyrighted but is free to use without permission or charge by researchers as long as credit is given to the authors of the scale"; "The use of this scale is permitted for non-commercial purposes only." No redistribution grant. Research/educational use; redistribution rights not granted by this repository — see eddiener.com/satisfaction-with-life-scale-swls/ |
| HEXACO-60 | `web/src/instruments/hexaco-60.ts` | Ashton & Lee (2009) | Author copyright: 54 of the file's 60 items are word for word the authors' own HEXACO-PI-R wording as posted in their 60- and 100-item forms (44 of them in the 60-item form), and none is word for word an IPIP item. The authors' page offers the forms "free of charge, but only for the purpose of non-profit academic research" and states: "we do not allow researchers to collect data through an online survey site or an app accessible by the general public." No redistribution grant. Redistribution rights not granted by this repository — see hexaco.org/hexaco-inventory |
| HEXACO-200 (HEXACO-PI-R) | `web/src/instruments/hexaco-200.ts` | Lee & Ashton (2004, 2018) | Author copyright: 58 of the file's 198 items are word for word the authors' HEXACO-PI-R wording as posted in their 60- and 100-item forms, and none is identical to a complete IPIP item; the others were not compared with the authors' full form, which is not posted. The authors' page offers its 60- and 100-item forms on the terms quoted for HEXACO-60 and directs readers to request the 200-item form from the authors; no redistribution grant was found. Redistribution rights not granted by this repository — see hexaco.org/hexaco-inventory |
| Moral Foundations Questionnaire 2 (MFQ-2) | `web/src/instruments/mfq-2.ts` | Atari, Haidt, Graham et al. (2023); MFQ-30: Graham, Nosek, Haidt et al. (2011) | Publisher copyright: 15 of the file's 36 items are MFQ-30 items printed in Graham et al. (2011), *Journal of Personality and Social Psychology* ("© 2011 American Psychological Association"), with no redistribution license. The MFQ-2's CC BY license (its authors' OSF project srtxn) covers MFQ-2 wording; two of the file's other items are MFQ-2 items, and the rest were not traced to either questionnaire. Redistribution rights not granted by this repository — see the cited articles |
| RIASEC markers (48) | `web/src/instruments/riasec-48.ts` | Holland's RIASEC types; 4 items IPIP (Goldberg); the source of the other 44 was not identified | Terms unconfirmed: 4 of the file's 48 items are IPIP items (ipip.ori.org, public domain); no source was found for the other 44, so no redistribution grant is claimed for them. Listed here conservatively, claiming neither a copyright nor a research-use permission. Redistribution rights not granted by this repository |
| Rosenberg Self-Esteem Scale (RSES) | `web/src/instruments/rosenberg.ts` | Rosenberg, M. (1965); the University of Maryland holds Rosenberg's papers | Terms unconfirmed: the University of Maryland's pages on the scale (socy.umd.edu/about-us/rosenberg-self-esteem-scale, /using-rosenberg-self-esteem-scale, /rosenberg-scale-faq) state no terms for its item text, and no other source found states them. Listed here conservatively, claiming neither a copyright nor a research-use permission. Redistribution rights not granted by this repository |

---

## Notes

- **Adaptive item banks** (`web/public/item-banks/big5-grm-params.json`,
  `hexaco-grm-params.json`) contain only IRT calibration parameters and
  **placeholder** item labels (e.g. `[Anxiety item 1]`), not verbatim
  third-party item text, and are covered by the MIT License.
- The conversational interview (`web/src/instruments/open-ended.ts`) is original
  content authored for this project and is covered by the MIT License.
- This file is a good-faith, conservative summary prepared without legal counsel.
  It is not legal advice. The cited sources govern in case of any conflict.
- Corrections and documented permission grants are welcome; please open an issue
  or pull request so this notice can be updated.
