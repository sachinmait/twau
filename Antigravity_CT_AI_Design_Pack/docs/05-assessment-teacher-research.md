# 05 | Worksheets, teacher delivery, assessment and R&D protocol

## Worksheet architecture
Every one of the 59 mission blocks receives an interactive worksheet whose components are reusable and grade-appropriate. For each mission build:
1. A short scenario and one learning objective; a guided worked example.
2. A set of 3–6 tasks for G3–4 or 4–8 scaffolded tasks for G5–6 (design targets, adjust by complexity), including at least one novel application.
3. A response area matched to task type: selectable cards, short number input, reorder, label, diagram/tree builder, pixel drawing with accessible grid controls, editable chart/data table, test-case logger, or reflection/checklist. Use a structured text field only where appropriate; no unnecessary typing for younger pupils.
4. An editable “My work” page with per-question state (draft / checked / needs revision / review pending), specific feedback, retry, local autosave if permitted, and optional print/export.
5. A local artifact composer that accepts only safe typed data: e.g. ordered flowchart, rule tree, charts, dataset summary and test report, editable charter or capstone board. Do not rely on arbitrary uploads or third-party docs.

All these must be possible in-interface. The worksheet has a teacher-print view as a convenience for unplugged periods; no external download is required to complete it. Online and paper evidence may be combined; a learner can enter non-identifying observations obtained during offline work. Teacher review checklist distinguishes verified offline evidence from self-declared work. Build worksheet blocks driven by JSON using a discriminated union (type: choice, multiChoice, reorder, match, number, shortText, grid, tree, table, chart, drawing, reflection, checklist, engineState, artifact). Include stable task ID, prompt, prompt-level accessibility labels, constraints, evaluator key, answer/correctness rule, feedback variants, hint ladder, support for open response rubric, and printable rendering. Review answer keys and rubrics before UI release. Do not expose proprietary school content or claim effective security of local answer keys; in-browser assets can be inspected.

### Teacher cards for every mission
Grade, subject integration, week span and total/plugged/unplugged minutes; objective; prior knowledge; setup/materials (low-cost); unplugged facilitation; screen activity; worksheet instructions; example solution(s) and valid alternatives; misconceptions; differentiation, accessibility/no-device options; formative check; evidence/rubric; extension and homework only if optional; “avoid personal data” reminder. Teacher can project app without invoking student profile. Print CSS yields A4 pages with headings, writing space, readable black-white controls, and no clipped diagrams. Every online worksheet also has a readable printable version for offline participation.

### Assessment policy
Separate correctness, assistance, artifact review and completion. Proposed four-tier rubric per objective:
- **Beginning (0):** no evidence of the objective yet, or misconception.
- **Developing (1):** partial correct evidence or guided performance.
- **Applying (2):** independently meets objective in main challenge.
- **Transferring (3):** applies to novel case and explains/justifies with evidence.
Use only as formative guidance, not high-stakes grading. For auto-checkable tasks show correct/total and objective-level criteria; no score from time, clicks, or retries. Human-reviewed artifact criteria: concept accuracy, reasoning/test evidence, clarity of representation, responsible use. G3–4 simple icon + words; G5–6 rubric table with examples. Independent performance after hint on a different challenge is eligible for independent mastery; display prior assisted check accurately. Teacher mode can enter "reviewed locally" with confirmation, but local reviews not authenticated or institution-grade records. Export individual anonymous profile progress or a local class aggregate if enabled explicitly; not centrally merged.

### Capstone evidence checklist (Grade 6)
- Problem: local community context, stakeholder need without names; success criterion measurable.
- Data: count at least 50 safe real observations; type/units, collection context, missing or invalid values, sampling limits. Teacher verifies count/provenance, not software guessing.
- Prototype: functional inline tree/simulation/classifier template or described offline build; input/output, known assumptions, demos.
- Risk: three failure/fairness conditions, each with test, observed outcome, and proposed human-in-the-loop safeguard.
- Demo: five-minute team presentation, live prototype, ethical card, self-reflection and reviewed rubric. In-app editable pitch board and export; no required slide-making service.
- Evaluate each of four criteria 0–3; teacher selects grade-specific criteria, record review state and evidence, no fully automatic marks for ethics or open-response tasks.

## R&D and implementation evaluation
Use an educational design-based research cycle: jointly design classroom tasks → pilot in small sessions → observe usability and learning evidence → revise → repeat in larger class. Before collecting evaluation data involving children, obtain institution/school approval and appropriate guardian consent/child assent per applicable requirements; ethics/legal review if needed. The app is not research consent infrastructure. Default to local-only, no automated analytics. If formal study approved, extract minimal de-identified, aggregated outcomes via supervised, explicit export. Never capture names, faces, voices, precise location, contact details, or identifiable free text in the product research dataset. Retain research files only in approved institutional storage; set retention/deletion and access arrangements outside app. Allow participation in learning without research participation, no disadvantage.

### Questions and indicators
| Question | Measure | Collection (manual/opt-in) |
|---|---|---|
| Do students learn the targeted CT/AI objective? | Matched pre/post low-stakes concept questions; artifact rubric; error taxonomy | Teacher scores paper or local anonymous form; compare matched concept and equivalent transfer task |
| Are learners motivated to return? | Voluntary return/choice of optional replay, student-rated enjoyment/competence, teacher observation of engagement | Facilitator tally with consent; short anonymous age-appropriate 3-point/5-point survey, no tracking by default |
| Can diverse learners use it? | Task-completion rates, help requests, accessibility barriers, keyboard/touch usability | Observed sessions with permission, accessibility checklist |
| Is the site compatible with low-resource schools? | Time to load, device/browser performance, no external network, offline readiness, storage failures | Test on actual baseline devices; no child telemetry |
| Does digital work preserve pedagogy? | Lesson plan minutes, unplugged participation, artifact quality, teacher readiness | Teacher planning and observation; no screen surveillance |
| Are AI concepts understood accurately? | Distinguish confidence from accuracy, train/test, bias and human oversight; counterexample reasoning | Age-specific scenario questions and reviewed artifacts |

Suggested staged pilot (proposed, not implemented): 1–2 teachers review content and accessibility; small supervised learner usability sessions across ages/devices; one unit pilot with pre/post and transfer assessment; revise based on friction; extend across grades. Choose actual sample, design, comparator and analysis with research lead; if causal claims are desired, use appropriate comparable groups and account for clustering, baseline and confounding. Report counts, missingness, variability and limits; do not fabricate expected gains or infer causality from simple before/after. Publish only de-identified aggregate findings. Include teacher feedback and children's optional input on characters, colors and usability; no pressure to return, no psychological profiling. 
