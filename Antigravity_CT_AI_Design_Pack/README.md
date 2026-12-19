# CT Quest | Antigravity build-ready design pack

**Working name:** CT Quest (changeable).  
**Scope:** Grades 3–6, 32 teaching weeks per grade, 128 grade-weeks, 16 units, 59 mission blocks.  
**Delivery:** A static, browser-only, gamified teaching companion for the supplied interdisciplinary CT/AI curriculum. This pack is a specification and implementation handoff, not an already-built or tested website.

## Start here

1. Extract this ZIP into a new project directory; open that directory in Google Antigravity. Preserve the source curriculum and `AGENTS.md` at the project root.
2. Read `docs/01-product-and-pedagogy.md`, `docs/02-experience-and-visual-design.md`, `docs/03-technical-architecture.md`, and `content/curriculum-map.json`.
3. Run the **Phase 0 prompt** in `prompts/BUILD-PROMPTS.md` before permitting code changes. Approve the proposed scope and milestone plan. Workspace rules are in `AGENTS.md`.
4. Run one prompt at a time, from phases 1 to 9. Do not start the next phase until its acceptance gate passes. The pilot grade is Grade 3, Unit 3.1; expand by reusable mechanics, not individually hand-coded pages.
5. Use `docs/04-activity-engine-spec.md` to implement games; `docs/05-assessment-teacher-research.md` for assessment and research; `docs/06-quality-release.md` for verification.
6. Validate the curriculum map: `python3 tools/validate_curriculum.py`. The Python script validates the supplied data contract; it is not required at website runtime.
7. Require clean, locally reproducible build/test output, a static `dist/` directory, browser screenshots of the actual site, and a deployment walkthrough. Deploy only after reviewing the full release checklist.

## File map

| File | Purpose |
|---|---|
| AGENTS.md | Persistent non-negotiable Antigravity project rules |
| content/source-curriculum.txt | Supplied curriculum, unchanged; source of educational scope |
| content/curriculum-map.json | Machine-readable grade, term, week, hours and mission-to-engine mapping |
| schemas/curriculum.schema.json | Structural design-time contract for curriculum content |
| content/sample-data.csv | Synthetic, intentionally messy classroom audit dataset (no real students) |
| content/sample-classifier.json | Synthetic feature data with separated training/test examples |
| content/mission-example.json | Fully worked sample mission content and answer-key contract |
| docs/01-product-and-pedagogy.md | Product brief, grade progression, scope and learning constraints |
| docs/02-experience-and-visual-design.md | UX, information architecture, wireframes, visual system and asset guidelines |
| docs/03-technical-architecture.md | Static architecture, React, optional 3D, ML, offline, persistence, data governance |
| docs/04-activity-engine-spec.md | Reusable interaction patterns, simulation rules, scoring/feedback and test cases |
| docs/05-assessment-teacher-research.md | Offline tasks, artifacts, evaluation, research and pilot plan |
| docs/06-quality-release.md | Test and accessibility matrix, rollout, acceptance, deployment and references |
| prompts/BUILD-PROMPTS.md | Copy/paste prompts and completion gates for Antigravity |
| tools/validate_curriculum.py | Standard-library structural and arithmetic validation for the curriculum map |

## User decisions needed before launch (not blockers for prototyping)

- Final platform name, logo, approved language(s), school branding and device/browser baseline.
- Teacher-approved textbook excerpts, answer keys, images, local examples and any adapted material.
- Whether optional device camera/microphone activities, optional external platform handoffs, downloadable student artifacts, and installable offline mode are approved.
- Deployment URL/base path and static hosting choice; no app server, account service or database.
- Pilot school arrangements, formal research approvals, consent and data-retention process if conducting a study.

Defaults are English, fictional Indian school/community contexts, no child-identifying data, no camera/mic required, no external API or embedded platform, all progress local, interactive 2D first, selective 3D only where instructionally justified. The platform deliberately complements rather than replaces unplugged teaching.

## Authority and precedence

Source curriculum controls weekly scope and required outcomes; this package provides proposed digital adaptations. Accessibility, privacy, child safety and static-only constraints take precedence over flashy presentation. Flag conflicts in a decision log instead of silently modifying curriculum. Do not claim external curricula accreditation, research impact or successful testing until evidence is available.

**Additional non-negotiable product goals:** every worksheet can be completed, reviewed and resumed inside the app (printing optional), including charts, diagrams, open-response reflection and capstone templates; original companion characters and a vibrant grade-world interface build intrinsic motivation. The learning passport, replay variants and skill stamps reward learning rather than time online. See guides 01, 02, 05 and phased prompts.
