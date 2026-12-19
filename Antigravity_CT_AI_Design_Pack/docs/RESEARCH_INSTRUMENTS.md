# CT Quest — Educational Research Pilot Instruments (10 Draft Tools for Ethics Review)

> **Usage Notice:** These instruments are ready-to-review paper/offline drafts for institutional ethics approval and teacher review prior to any classroom pilot. Collect **zero personally identifiable information**—use anonymous study codes only (e.g., `G3-07`).

---

## Instrument 1: Grade-Appropriate Pre-Assessment (Sample Items per Grade)

*Administered before unit start (15–20 min; no grades or penalties).*

- **Grade 3 (Unit 3.1 — Sequencing & Debugging):**
  1. Number these 4 steps for brushing teeth in a working order: *(Rinse mouth / Put toothpaste on brush / Pick up toothbrush / Brush teeth)*.
  2. Can two steps in packing a school bag (putting in maths book and putting in lunchbox) be swapped without breaking the task? *(Yes / No — explain in 1 sentence)*.
  3. On a 3×3 courtyard grid, a turtle starts at `(0,0)` and must reach `(2,1)` avoiding a puddle at `(1,0)`. Write a working arrow path.
- **Grade 4 (Unit 4.2 — Binary & Pixels):**
  1. Using 5-bit place values (`16, 8, 4, 2, 1`), write the binary code for `13` and decode `10100`.
  2. Why does omitting trailing zeros in an 8-column pixel row distort the picture?
- **Grade 5 (Unit 5.3 — Local ML & Evaluation):**
  1. Why should a machine learning model be tested on examples it did **not** see during training?
  2. If a nearest-neighbour model predicts `"Plastic"` with a vote score of `2/3 (67%)`, does that guarantee the object is plastic? Explain why or why not.
- **Grade 6 (Unit 6.1–6.2 — AI Systems & Critical Literacy):**
  1. A simple bag-of-words classifier reads `"This app is not helpful."` Why might it still predict `"Positive"`?
  2. A next-word frequency model trained on 4 sentences predicts `"sat"` (`75%`) and `"ran"` (`25%`) after `"cat"`. Does it understand what a cat is? Explain.
  3. When a claim is not supported or contradicted by reliable evidence, what verdict should an investigator choose?

---

## Instrument 2: Equivalent Post-Assessment (Parallel Form)

*Administered after unit completion using structurally isomorphic, novel everyday contexts to prevent pure memorisation:*
- **Grade 3:** Ordering steps to wash hands + swapping independent picnic-packing steps + navigating a fresh 3×3 garden grid around a flowerbed at `(0,1)`.
- **Grade 4:** Encoding `19` and decoding `01101` in 5-bit binary (`16, 8, 4, 2, 1`) + fixing an 8-bit shifted pixel row.
- **Grade 5:** Explaining train/test leakage with a fresh leaf-sorting example + interpreting a `3/3 (100%)` vote score on a dim-light misclassified specimen.
- **Grade 6:** Analysing a negation review (`"Not a bad explanation"`) in bag-of-words + calculating exact bigram percentages from a fresh 4-sentence corpus + evaluating a 3-claim source card (`Supported` / `Contradicted` / `Insufficient Evidence`).

---

## Instrument 3: Concept Transfer Tasks (Unfamiliar Problems)

*Evaluates whether learners apply concepts outside CT Quest screens (scored `0 = Not yet`, `1 = Partial`, `2 = Clear transfer`):*
- **Grade 3:** Design a 5-step algorithm for a classmate to draw a paper boat, deliberately insert 1 bug, and show how to debug it.
- **Grade 4:** Invent a 3-bit code (`4, 2, 1`) to signal 6 different school bell alerts and explain what `000` represents.
- **Grade 5:** A school library wants to predict which books are damaged using photo brightness. Identify one potential bias if training photos were only taken near sunny windows, and propose one data fix.
- **Grade 6:** Draft a 4-point classroom policy explaining when a student may use an AI text tool ethically, what must be verified manually, and what must be disclosed.

---

## Instrument 4: Classroom Learner Observation Checklist

*Observer records counts per 30-minute session for a consenting study code:*

| Observable Behaviour | Count / Tally | Brief Context Note (No Names) |
|---|---|---|
| Opened Stage B Concept Card independently | | |
| Used Stage C Watch & Learn (Play / Pause / Replay) | | |
| Requested `Need Help?` after a mistake (record highest level 1–5) | | |
| Recovered from an error without calling the teacher | | |
| Requested teacher help — **Technical/UI** | | |
| Requested teacher help — **Conceptual/Reading** | | |
| Completed interactive worksheet & saved/reviewed work | | |
| Voluntarily retried an assisted task or opened next mission | | |

---

## Instrument 5: Voluntary Student Feedback Questionnaire (Grades 3–6)

*Anonymous; Grades 3–4 use 3-point smiley/word scale (`Yes`, `A little`, `No`); Grades 5–6 use 5-point scale (`Strongly Disagree` to `Strongly Agree`):*
1. I understood what to do in the mission without asking my teacher.
2. Watching the step-by-step worked example helped me learn.
3. When I made a mistake, the hints helped me figure out the answer myself.
4. The four mentors (Tara, Binni, Kiko, Nila) felt helpful and easy to follow.
5. The text size, buttons, and colours were comfortable to read and tap.
6. I would like to come back and try another mission or fresh practice on my own.
7. *(Open)* What was one thing you liked, and one thing that felt confusing?

---

## Instrument 6: Teacher Feedback Questionnaire

1. Compared with standard lessons, how much whole-class explanation did you need before students started? *(Much less / Somewhat less / About the same / More)*
2. Did the unplugged hands-on activities integrate smoothly with the digital worksheets?
3. Were the Teacher Guide answer keys, misconceptions, and auto-checked vs. human-review labels clear and accurate?
4. Which specific missions (list Mission IDs) required unexpected teacher explanation or language simplification?
5. Did the local-only storage / Guest Mode / JSON backup workflow fit your school's devices cleanly?
6. Any safety, accuracy, or cultural-context revisions recommended?

---

## Instrument 7: Character Effectiveness Evaluation Sheet

*Rate each mentor (`1 = Rarely helpful` to `4 = Consistently helpful`) + brief observation:*

| Mentor | Pedagogical Role | Clarity of Explanation | Helpfulness Without Giving Answer Away | Age Appropriateness | Notes / Suggested Edits |
|---|---|---|---|---|---|
| **Tara** | Discover & Understand | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | |
| **Binni** | Watch & Learn / Activity | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | |
| **Kiko** | Debugging & 5-Level Hints | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | |
| **Nila** | Reflection & Passport | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | 1 / 2 / 3 / 4 | |

---

## Instrument 8: Usability & Accessibility Observation Sheet

| Usability Criterion | Observed Smoothly | Minor Hesitation | Blocked / Needed Help | Device / Viewport Note |
|---|---|---|---|---|
| Opening grade hub & starting first mission | [ ] | [ ] | [ ] | |
| Navigating 6-step mission rail (`1. Connect` to `6. Artifact`) | [ ] | [ ] | [ ] | |
| Operating interactive controls (tap/keyboard reorder, grids, sliders, checkboxes) | [ ] | [ ] | [ ] | |
| Finding and stepping through `Need Help?` (Levels 1–5) | [ ] | [ ] | [ ] | |
| Using `Listen` (local read-aloud), Text Size, or High Contrast | [ ] | [ ] | [ ] | |
| Reviewing completed work (`Review My Work`) & printing A4 | [ ] | [ ] | [ ] | |

---

## Instrument 9: Independent Learning Observation Rubric

| Level | Descriptor |
|---|---|
| **Level 4 — Independent** | Learner completes Discover, Understand, Watch & Learn, Practice, Challenge, and Worksheet using in-app hints/replays with **0** conceptual teacher interventions. |
| **Level 3 — Mostly Independent** | Learner uses in-app scaffolds effectively and requires **1** brief teacher prompt (e.g., reading one unfamiliar word or clarifying a physical step). |
| **Level 2 — Guided Support Needed** | Learner needs **2–3** conceptual teacher explanations despite opening Watch & Learn and `Need Help?`. |
| **Level 1 — Teacher-Dependent** | Learner cannot progress without continuous adult guidance (flag Mission ID as a priority redesign target). |

---

## Instrument 10: Suggested Pilot Analysis & Coding Sheet

| Study Code | Grade | Unit | Pre (%) | Post (%) | Gain ($\Delta$) | Transfer (0–2) | Indep. Rubric (1–4) | Teacher Conceptual Interventions | Assisted vs. Mastered | Key Qualitative Note |
|---|---|---|---|---|---|---|---|---|---|---|
| *(Example format only — zero real data)* | G3–G6 | 3.1–6.4 | | | | | | | | |
