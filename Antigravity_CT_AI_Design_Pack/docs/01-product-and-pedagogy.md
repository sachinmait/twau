# 01 | Product, learning design and scope

## Product vision

CT Quest is the interactive companion to a four-year Computational Thinking and Artificial Intelligence programme. Students are explorers working on everyday challenges in an Indian home, classroom, school garden and neighbourhood. They reason before coding, act on virtual objects, see the consequences of their decisions and take evidence back to hands-on classrooms. No generic arcade game detached from learning outcomes. No AI chatbot required.

**Primary user:** learners aged 8–12. **Secondary user:** teachers/facilitators, who need preparation, printable activities, answer keys and reviewable artifacts. **Context:** school computer lab, shared tablets, home browser, teacher projection; intermittent connectivity; different reading fluencies.

### Curricular constraints

| Grade | World (proposed) | Units | Annual | Term 1/2 | Plugged / unplugged |
|---|---|---:|---:|---:|---:|
| 3 | Nature & Logic Explorers | 3.1–3.4 | 50h | 25/25h | 10h / 40h |
| 4 | Code & Pattern Builders | 4.1–4.4 | 50h | 25/25h | 10h / 40h |
| 5 | Data & AI Investigators | 5.1–5.4 | 75h | 38/37h | 37.5h / 37.5h |
| 6 | Responsible AI Innovators | 6.1–6.4 | 75h | 38/37h | 37.5h / 37.5h |

All grades contain 32 teaching weeks, W1–16 and W17–32. Grade 6 Unit 6.3 runs W17–22 and capstone W23–32. Actual average annual study time is 50/32 = 1.56h or 75/32 = 2.34h per week. Plugged time is the total of digital teaching, demonstration, interaction and any optional approved coding tool work, not extra time. Use the suggested per-mission allocation in JSON; teachers may split it across sessions while preserving grade totals. For Grades 3–4, aim for 10–20 minute online bursts per session, with paper or movement before and afterward. Grade 5–6 digital activities may span multiple short lab sessions. No hard timer or forced lockouts.

Each mission maps to an existing TWAU, Science, Social Studies, Mathematics, Language or Value Education topic, observable objective, interaction, unplugged task, evidence, and formative check. Source names of ScratchJr, Scratch, Code.org, Google Teachable Machine, Machine Learning for Kids are preserved as suggested teacher alternatives. The website must remain complete without them: provide browser-native equivalents for their pedagogical capabilities; do not embed, imitate proprietarily or require network/account access.

### Learning progression and tone
- Grade 3: physical objects, picture-first stories, one instruction at a time, up to 3–6 objects/steps initially. Read-aloud optional; never require typing. Everyday sequences, leaves, rain, school bags. Use neutral terms (smart machine responds to inputs, no feelings).
- Grade 4: rule cards, loops, binary grids, examples vs rules, careful verification. Use short problem statements and explicit counterexamples; visual and numeric representations side by side.
- Grade 5: variables, tables, charts, model training/testing, confidence, data fairness. Introduce experiment controls and reproducible observations. Emphasise data quality; accuracy alone does not establish fairness.
- Grade 6: layers/feature weights, next-token probabilities, critical AI literacy, data governance and capstone. Require evidence and trade-offs; human review matters, and high-stakes examples are conceptual classroom debates, not decision tools.
- Support English initially, translatable content keys and reversible locale preference; no untranslated mixed content. Add Hindi/other languages only with reviewed translations. Indian contexts must not stereotype class, caste, gender, accent or disability.

### Mission rhythm (repeatable, not rigid)
1. **Connect:** Present an age-appropriate scenario, prior subject topic, one question, and predicted result.
2. **Explore offline:** Use cards, paper, floor grids, classroom objects or respectful observation. Print-friendly steps/materials. No unsupervised risky physical tasks (e.g., blindfold navigation only teacher-supervised clear space or use a partner as a 'robot' with eyes open).
3. **Try:** Browser model/game with clear goal, guided example, immediate explanatory feedback and multiple attempts.
4. **Challenge:** A new scenario or changed condition; independent reasoning, hints available, no speed score.
5. **Reflect:** Explain what changed/why, compare with offline observations; rubric-based where necessary.
6. **Create:** Save or print a tangible artifact; the teacher validates the offline component. Show next lesson or return to unit map. Completion is not equivalent to proven mastery.

### Gamification that teaches
- Mission markers and visible term/unit progress; unlocks are narrative recognition, not content gates. All lessons remain reachable (including with teacher guidance).
- Award at most three evidence stars per mission: concept demonstrated, challenge solved/tested, reflection/artifact reviewed. Pending third star only on verified teacher review or clearly labeled self-check; do not conflate self-report with independent assessment.
- Unit badges for demonstrated skills (Sequence Solver, Rule Builder, Data Detective, Model Tester, Ethical Designer), not attendance. Retain best mastery evidence, allow retries; do not deduct points or add random rewards, leaderboards, streaks, ads, paid items or daily notifications.
- Hint ladder: recall relevant idea → highlight next choice → worked example and new equivalent check; log assisted versus independent success locally if enabled. Feedback explains consequences, e.g. "The seed needs water before germination. Move this card earlier." No shame colors or scolding.
- Celebrate quietly with small optional feedback animation; reduced motion and audio defaults off. Use pause/resume and optional teacher-controlled sequencing.

### Scope and milestone priority
P0 (release-blocking): grade/term map, mission engine, all 59 playable lesson blocks and interactive worksheets, teacher cards, capstone portfolio, actual local classifier training/testing, local progress and privacy, accessibility, original companion/world artwork, skill passport and replay. P1 (recommended after core): additional scenario variants, richer visualization, data-file import and export polish. P2 (optional): selected 3D, speech/recording only if approved, offline-install enhancements, extra language translations. A release marketed as full curriculum must not ship missing P0 requirements. A pilot can be explicitly labeled partial (3.1 only).

Non-goals: LMS replacement, centralized grading, teacher login, multi-user sync, live chat, generative AI API, online moderation, live multiplayer, device-based proctoring, biometric recognition, child behavior tracking, remote homework upload. No requirement to reproduce proprietary Scratch or other game UIs.

### Interactive worksheet system (required for every mission)
No learner worksheet is download-only. Implement a responsive WorksheetCanvas renderer with typed reusable question/task components: single/multiple select, reorder, match, numeric/short text, draw/pixel/grid, label diagram, fill editable table, classify, build a tree/flowchart, chart builder, local data comparison, check/reflection, artifact composition and rubric checklist. Every worksheet must be navigable in the app, editable until submitted, resumable locally, reviewable with detailed feedback and optional print/export. Scaffold age-appropriate fields, never solicit identifying data. For tasks whose evidence is an offline phenomenon (teacher-observed collaboration, physical sorting, local observation) users use the interface to record their de-identified observations/self-check; teacher separately reviews. Provide paper/print alternative for unplugged delivery while preserving all functionality online. The browser provides instructions and an interactive recording sheet, not a mandate to spend unplugged time on a screen. Incorporate worksheet completion into mission evidence; do not require a second redundant activity for completion. Each engine's worksheet can share the activity state, use a "Review my work" screen, and present editable evidence entries.
