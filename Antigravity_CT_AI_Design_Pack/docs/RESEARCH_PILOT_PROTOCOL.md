# CT Quest — Structured Educational Research Pilot Protocol (Zero-Tracking, Ethics-First)

> **Mandatory Ethics & Governance Notice:** Do **not** collect data from children or initiate this pilot without prior written institutional ethics / review board approval (where applicable), formal school leadership permission, informed parent/guardian written consent, and age-appropriate child verbal/written assent. Participation must be completely voluntary with zero academic penalty for declining or withdrawing.  
> **Zero-Telemetry Constraint:** CT Quest intentionally includes **no** analytics SDK, user tracking, automatic upload, or hidden logging. All pilot observations and assessments are collected externally on paper or teacher-managed de-identified local sheets under approved institutional protocols.  
> **Status:** *Proposed protocol — no classroom trial has been conducted and no learning-gain results exist yet.*

---

## 1. Educational Problem & Research Motivation (Section 9.5)

Primary and upper-primary schools increasingly seek to teach Computational Thinking (CT) and Artificial Intelligence (AI) literacy in Grades 3–6, yet face four persistent barriers:
1. Limited specialist CT/AI teacher preparation across rural, semi-urban, and urban schools.
2. Over-reliance on cloud-dependent tools requiring student accounts, stable broadband, or commercial AI APIs.
3. Conflation of screen-time drills with authentic unplugged conceptual reasoning and hands-on inquiry.
4. Misleading "black-box" AI demonstrations that anthropomorphise models or fabricate live training.

**Proposed Design Hypothesis (Not Yet Empirically Demonstrated):** A static, browser-local, character-led 8-stage learning environment pairing rule-based adaptive hints with genuine local simulations and self-guided interactive worksheets may enable Grades 3–6 children to acquire foundational CT/AI concepts with reduced teacher lecture dependency while preserving mandated unplugged hours and strict child privacy.

---

## 2. Pilot Evaluation Questions (11 Core Dimensions — Section 9.4)

| # | Evaluation Dimension | Operational Indicator | Primary Instrument(s) |
|---|---|---|---|
| **Q1** | **Conceptual understanding** | Change from pre-assessment to equivalent post-assessment per grade band | Instruments 1 & 2 |
| **Q2** | **Independent learning capability** | Share of mission stages completed without adult instructional explanation | Instrument 9 (Independent Learning Rubric) |
| **Q3** | **Student engagement** | Voluntary persistence, calm focus, and non-forced task completion | Instruments 4 & 5 |
| **Q4** | **Transfer to unfamiliar problems** | Performance on novel transfer items differing from worked examples | Instrument 3 (Concept Transfer Tasks) |
| **Q5** | **Character-led explanation effectiveness** | Comprehension of Stage A/B (Tara) and Stage C worked examples (Binni) | Instrument 7 (Character Evaluation) |
| **Q6** | **Progressive hint effectiveness** | Recovery rate after mistakes using Kiko's 5-level `Need Help?` ladder | Instruments 4 & 9 |
| **Q7** | **Reduction in teacher intervention** | Frequency & type of teacher interventions (technical vs. conceptual vs. safety) | Instruments 4 & 6 |
| **Q8** | **Age appropriateness of content** | Readability, cognitive load, and Indian-context familiarity per grade | Instruments 5 & 6 |
| **Q9** | **Accessibility & usability** | Navigation clarity, touch/keyboard comfort, read-aloud / zoom / contrast utility | Instrument 8 (Usability Observation Sheet) |
| **Q10** | **Worksheet completion & quality** | Quality of saved interactive worksheets, reflections, and unit artifacts | Teacher rubric review + local JSON/A4 review |
| **Q11** | **Voluntary revisit willingness** | Student-reported willingness and observed choice to revisit missions or try fresh practice | Instruments 5 & 6 |

---

## 3. Suggested Pilot Design & Scope

- **Recommended sample:** 1–2 sections per grade (Grades 3, 4, 5, and 6; approx. 25–35 consenting learners per grade) across 1–2 partner schools with representative classroom hardware (desktop lab, Chromebooks, or tablets).
- **Duration:** 4–6 weeks covering 1 complete curriculum unit per grade (e.g., Unit `3.1`, Unit `4.2`, Unit `5.3`, Unit `6.1`), preserving the exact curriculum unplugged/digital hour split (`80/20` G3–4; `50/50` G5–6).
- **Facilitation protocol:**
  1. Administer paper Pre-Assessment (15–20 minutes, de-identified code only).
  2. Introduce CT Quest using only the built-in 4-step **Onboarding Tour**; teachers deliberately refrain from pre-teaching Stage B concepts so independent readiness can be observed honestly.
  3. Record neutral classroom observations (Intervention count, Hint usage, Usability friction) using Instruments 4, 8, and 9.
  4. Facilitate scheduled hands-on unplugged activities and authentic human artifact reviews as intended by the curriculum.
  5. Administer equivalent Post-Assessment + Concept Transfer Tasks (20–25 minutes) and voluntary student/teacher feedback sheets (Instruments 5, 6, 7).

---

## 4. Privacy, Consent & De-Identification Safeguards

- **Study codes only:** Each consenting student receives a random non-identifying study code (e.g., `G5-A-14`). The school's code-to-name lookup sheet remains locked offline with the school coordinator and is never entered into CT Quest or shared with external researchers.
- **No app telemetry:** CT Quest operates in normal browser-local mode (or Guest Mode on shared computers). If teachers export de-identified CSV/JSON summaries for approved scoring, filenames and aliases must contain only the anonymous study code.
- **Right to opt out:** Students who decline participation still receive the full regular classroom CT/AI instruction with zero disadvantage.

---

## 5. Proposed Research Analysis Framework

- **Quantitative (descriptive & paired non-parametric/parametric checks where sample size permits):**
  - Paired pre-to-post gain score ($\Delta = \text{Post} - \text{Pre}$) and normalised learning gain $g = \frac{\text{Post} - \text{Pre}}{100 - \text{Pre}}$ computed separately per grade.
  - Distribution of independent vs. assisted completions and concept transfer rubric scores (`0–2` per item).
  - Median & interquartile range of teacher conceptual interventions per 30-minute session.
- **Qualitative (thematic coding):**
  - Double-coded analysis of usability friction logs, misconception patterns, character-dialogue helpfulness, and teacher facilitation reflections.
- **Honest reporting rule:** Publish null findings, grade-specific usability bottlenecks, and ceiling/floor effects transparently alongside positive trends. Never extrapolate small-sample pilot observations into universal efficacy claims.
