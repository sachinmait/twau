# Placeholder and defect report

## Status

Static configuration checks found no critical or major structural defects after the fixes below. This is not a claim that every rendered control or all 59 missions were exhaustively tested in a browser.

## Resolved defects

| Severity | Defect | Correction and evidence |
|---|---|---|
| Critical | G5-U3-M1's four sequence cards had `label` properties, but the shared sequence renderer and move controls require `text`. | Corrected the four records. Config-wide sequence tests check visible card text and that each configured answer passes the evaluator. The browser check confirmed named cards, functional movement and no `undefined`. |
| Major | G6-U4-M3's prototype could be assessed using only learner-entered expected/actual text. | Added computed local decision-tree, threshold and neighbour-voting test runs. Assessment requires a current run that matches the selected configuration. Unit tests cover stale and unrun results; browser testing observed computed results from all three models. |
| Minor | Learner worksheet headers exposed task identifiers and phase/engine labels. | Removed task codes from 29 reusable activity headers and simplified the G6 prototype activity copy. |
| Minor | Browser requested an absent favicon. | Added a local SVG favicon and HTML link. |

## Audit results

- `npm run build` validates the curriculum schema and all **59 mission configurations**.
- `npm run test:e2e` passes **27 tests with 0 failures**; 3 desktop-only sweeps are skipped on the mobile Chromium project. The desktop 59-route sweep verifies each route and its worked-example step, not every interaction.
- `npm run validate:curriculum` passes for 4 grades, 16 units, 59 mission IDs and 24 engines, including week and time allocations.
- `node tools/qa_phase8_audit.mjs` reports **0 critical, 0 major, 12 minor** findings. Minor findings include editorial-tone/filler heuristics and one US-spelling match in an engine comment; some “magical” matches are explicitly used to reject magical explanations.
- The placeholder heuristic did not identify unfinished learner content in the checked mission configuration strings. Names such as `attributionPlaceholder` are input-field identifiers, not displayed placeholder copy.

## Remaining verification gaps

- **Major — Mission validation:** all 59 routes have not received complete browser interaction, correct/incorrect-answer, hint, worksheet, assessment, save/reload and storage-failure verification.
- **Major — Accessibility review:** a complete keyboard-only and assistive-technology review is not complete. Automated accessibility checks cover selected routes and flows only.
- **Optional — Platform coverage:** Chromium E2E covers offline reload, external-network blocking, WebGL fallback and five desktop viewport widths. Firefox/Safari and physical school devices still need review.
- **Informational — Teacher metadata:** some mission JSON retains internal technical details in teacher/support fields. These are not intended for the ordinary learner view and should remain available to teachers.

See `MISSION_FUNCTIONAL_COVERAGE.md` for the tested scope and per-grade coverage boundary.
