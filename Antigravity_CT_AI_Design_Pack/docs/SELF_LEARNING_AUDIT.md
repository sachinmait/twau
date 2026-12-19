# CT Quest — Self-Learning Readiness Audit (Grades 3–6 · 59/59 Missions)

## 1. Executive Summary

All **59 missions across Grades 3, 4, 5 and 6 (16 units)** have been audited and upgraded to operate as a self-paced, character-led digital learning environment with minimal teacher supervision and zero backend or remote AI dependencies.

### Readiness Summary
- **Total missions audited:** 59 / 59 (100% curriculum coverage preserved)
- **Stage A & B (Discover + Understand — Tara · Concept Mentor):** 59 / 59 missions include a prediction trigger and concise Concept Card
- **Stage C (Watch and Learn — Binni · Activity Mentor):** 59 / 59 missions include an interactive, pausable, repeatable step-by-step worked example
- **Stage D–F (Guided Practice, Independent Challenge & Client-Side Adaptive Remediation — Binni & Kiko):** 59 / 59 missions track per-task attempts, consecutive misses, 5-level progressive "Need Help?" support, independent vs. assisted completion, and optional Mastery Extensions
- **Stage G & H (Reflect, Create & Learning Passport — Nila · Reflection Mentor):** 59 / 59 missions separate objective verification from self-evaluation rubrics/human teacher review, update the Learning Passport, and recommend next steps without streaks or penalties
- **Fully independent digital + offline missions:** 30 / 59
- **Missions with adult-supervised physical/community offline step (safe desk alternative included):** 9 / 59
- **Missions retaining authentic human teacher assessment (open-ended ethics, capstones, or real-world provenance):** 26 / 59

---

## 2. Character-Led Teaching & Adaptive Remediation Implemented

| Virtual Mentor | Pedagogical Role | Active Learning Stages | Expressions Implemented |
|---|---|---|---|
| **Tara** | The Concept Mentor | Stage A (Discover), Stage B (Understand), Welcome-Back Recap | Explaining, Recognising |
| **Binni** | The Activity Mentor | Stage C (Watch & Learn), Stage D (Guided Practice), Offline Guide | Demonstrating |
| **Kiko** | The Problem-Solving Mentor | Stage E (Independent Challenge), Stage F (Remediation), 5-Level Need Help | Thinking, Offering a hint, Encouraging another attempt |
| **Nila** | The Reflection Mentor | Stage G (Reflect & Create), Stage H (Learning Passport & Recommendations) | Explaining, Recognising |

### Client-Side Adaptive Rules Verified (`src/features/adaptive/adaptiveEngine.ts`)
1. **First incorrect attempt** -> Kiko offers a small conceptual clue (Need Help Step 1–2).
2. **Repeated incorrect attempt (2nd)** -> Kiko highlights the specific rule or step (Need Help Step 3).
3. **Continued difficulty (3rd+)** -> Binni offers a simpler worked example (Need Help Step 4 / Watch & Learn replay).
4. **Correct response with assistance** -> Kiko invites a fresh independent practice round; Learning Passport records *Completed with assistance* rather than independent mastery.
5. **Correct independent response** -> Nila confirms independent understanding and unlocks progression.
6. **Demonstrated conceptual mastery (all objective tasks passed independently)** -> Unlocks an optional *Mastery Extension* prompt with zero penalty if skipped.
7. **Returning after a break** -> Tara displays a concise *Welcome Back Recap* banner with 1-click resume or concept review.

### Optional Local Speech & Selective 3D
- **Browser-local read-aloud (`src/features/audio/localSpeech.tsx`):** Uses local Web Speech API (`en-IN` / `en-GB` voices when available; zero cloud calls) on mission objectives, Discover prompts, Understand cards, Watch & Learn steps, Offline steps, and Need Help hints—always paired with full readable text.
- **Selective lazy-loaded 3D (`src/features/viz3d/Selective3DView.tsx`):** Optional 3D Soil Moisture Cutaway (Grade 5 Irrigation) and 3D Neural Layer Cutaway (Grade 6 Neural Vote) loaded lazily via `React.lazy()`, with zero default 3D on Home, keyboard rotation controls, reduced-motion respect, and automatic 2D fallback when WebGL is disabled or blocked.

---

## 3. Editorial & Zero-Filler Audit Results (British English · Indian Contexts)

Executed via `node tools/editorial_audit.mjs` across all 59 mission configs plus companion & shell copy:
- **59 / 59** mission JSON files audited and re-validated with Ajv Draft 2020-12.
- **187** American spellings normalised to British English (`colour`, `favourite`, `labelled`, `organise`, `recognise`, `analyse`, `minimise`, `summarise`, `visualise`, `behaviour`, `centre`, `practising`, `penalise`, `generalise`, `anonymise`, `litres`, `neighbourhood`, `synthesise`).
- **78** AI-generated filler / exaggerated praise expressions (`"Spot on!"`, `"Awesome!"`, `"Brilliant!"`, `"Great work!"`, `"Good thinking!"`, `"Oops!"`) replaced with calm, precise Indian-schoolteacher feedback.
- **377** unnecessary exclamation marks replaced with full stops.
- **281** excessive em dashes simplified into clean clauses.
- **Grade 3 Unit 3.1** enriched with bespoke everyday Indian worked examples (making a vegetable sandwich, bean plant life cycle, courtyard tile path debugging, and rooftop rainwater flowchart).

---

## 4. Mission-Wise Self-Learning Readiness Matrix (All 59 Missions)

Each row verifies all 10 readiness criteria: clear objective without teacher explanation, in-app concept introduction (Tara), interactive worked example (Binni), self-explanatory controls, 5-level Need Help & adaptive remediation (Kiko), specific error feedback, independent challenge, interactive worksheet & artifact, editable review & local save, and explicit supervision/human-assessment boundary.

| Mission ID | Grade & Title | Stage A–B Discover/Understand | Stage C Watch & Learn | Stage D–F Hints & Remediation | Stage G–H Rubric & Passport | Supervision Status | Human Assessment Boundary |
|---|---|---|---|---|---|---|---|
| G3-U1-M1 | G3 · Everyday Algorithms | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U1-M2 | G3 · Decomposition in Nature | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U1-M3 | G3 · Grid Navigation | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U1-M4 | G3 · Debugging Lab | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U2-M1 | G3 · Attribute Hunt | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U2-M2 | G3 · Pattern Rules | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U2-M3 | G3 · Yes/No Decision Trees | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U2-M4 | G3 · Smart Classroom Waste Sorter | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G3-U3-M1 | G3 · Machine vs. Human | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U3-M2 | G3 · Sensor Safari | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U3-M3 | G3 · Visual Blocks | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G3-U3-M4 | G3 · Smart Device Design | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G3-U4-M1 | G3 · Private vs. Public | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G3-U4-M2 | G3 · Do Robots Have Feelings? | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G3-U4-M3 | G3 · Healthy Screen Habits | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G3-U4-M4 | G3 · Tech and Nature Fair | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G4-U1-M1 | G4 · Power of Loops | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U1-M2 | G4 · If-Then-Else in Daily Life | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U1-M3 | G4 · Block Coding Logic | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U1-M4 | G4 · Traffic and Pedestrian Simulator | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U2-M1 | G4 · Binary Basics | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U2-M2 | G4 · Pixel Encoding | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U2-M3 | G4 · School Data Collection | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G4-U2-M4 | G4 · Pixel Postcard Exchange | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U3-M1 | G4 · Rule-Based Robot | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U3-M2 | G4 · Learning from Examples | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U3-M3 | G4 · Pattern Confidence | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U3-M4 | G4 · Training Dataset Builder | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U4-M1 | G4 · Can Computers Make Things Up? | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U4-M2 | G4 · Stop, Look, Ask | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G4-U4-M3 | G4 · Kindness & Digital Footprints | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G4-U4-M4 | G4 · Digital Detective Exhibition | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U1-M1 | G5 · Coordinates and Events | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G5-U1-M2 | G5 · Variables and Thresholds | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G5-U1-M3 | G5 · Water Saving Simulation | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G5-U2-M1 | G5 · School Audit | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U2-M2 | G5 · Data Cleaning Lab | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U2-M3 | G5 · Data Storytelling | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U3-M1 | G5 · Anatomy of ML | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G5-U3-M2 | G5 · Hands-On Training | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G5-U3-M3 | G5 · Stress Testing | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G5-U4-M1 | G5 · Biased Classifier | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U4-M2 | G5 · Real-World Bias Cases | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U4-M3 | G5 · Debiasing Challenge | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G5-U4-M4 | G5 · Model Audit Fair | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U1-M1 | G6 · Pixel Matrices and Edges | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G6-U1-M2 | G6 · Human Neural Network | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G6-U1-M3 | G6 · Connecting ML to Interactive Apps | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G6-U2-M1 | G6 · Next-Word Prediction | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Fully self-checkable via objective evaluators + self-evaluation rubric |
| G6-U2-M2 | G6 · AI Fact-Checker Lab | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U2-M3 | G6 · Prompt Engineering and Honesty | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U3-M1 | G6 · Data Trails and Privacy | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U3-M2 | G6 · Automation Debate | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U3-M3 | G6 · AI Ethics Charter | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U4-M1 | G6 · Empathize and Define | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U4-M2 | G6 · Data Gathering | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline physical/community step recommends adult supervision (safe desk alternative provided) | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U4-M3 | G6 · Prototype Build | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U4-M4 | G6 · Bias and Failure Testing | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |
| G6-U4-M5 | G6 · Capstone Demo Day | Yes (Tara) | Yes (Binni) | 5-level Need Help + Adaptive (Kiko) | Yes (Nila) | Offline & digital steps safe for independent study | Objective tasks auto-checked; open-ended reflection/artifact/provenance requires human teacher review |

---

## 5. Activities That Genuinely Require Teacher / Adult Involvement

Rather than pretending software replaces teachers everywhere, CT Quest isolates adult involvement strictly to four authentic needs:
1. **Physical safety during selected offline tasks (9 missions):** e.g., classroom electrical switches during the Grade 5 resource audit (`G5-U2-M1`), scissors for Jar-of-Words strips (`G6-U1-M3`), outdoor garden/courtyard checks, or teacher-guided staff/peer interviews (`G6-U4-M1`). Every such mission explicitly displays an *Adult supervision recommended* badge alongside a safe independent desk alternative.
2. **Real-world data provenance verification (`G6-U4-M2`):** Software enforces ≥50 non-identifying rows and blocks PII headers/formula injection, while only a human teacher can confirm observations came from authentic school fieldwork.
3. **Open-ended ethical reasoning, creative artifacts & capstones (26 missions):** AI Ethics Charters (`G6-U3-M3`), Model Audit Fairs (`G5-U4-M4`), Fact-Check reflections (`G6-U2-M2`), Attribution notes (`G6-U2-M3`), and Capstone Demo Days (`G6-U4-M5`) provide learners with structured self-evaluation rubrics and save work as *Teacher Review Pending* rather than simulating fake AI grading.
4. **Targeted support for learners needing extra help:** Teachers can view all 59 Teacher Cards on `#/teacher` and review local student artifacts on `#/portfolio`.
