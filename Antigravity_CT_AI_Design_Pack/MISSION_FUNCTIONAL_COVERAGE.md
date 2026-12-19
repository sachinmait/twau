# Mission functional coverage

## Summary

All 59 mission configurations pass schema/curriculum validation. Automated tests cover shared evaluators and configuration invariants; selected browser journeys cover representative interactions. **Major validation gap:** the requested end-to-end functional audit of every mission is not complete, and no route is marked fully browser-verified based only on loading.

| Grade | Mission blocks included | Config/schema check | Browser interaction evidence |
|---|---|---|---|
| 3 (16) | G3-U1-M1–M4, G3-U2-M1–M4, G3-U3-M1–M4, G3-U4-M1–M4 | Pass for all 16 | G3-U1-M1 full journey, keyboard/tap reorder, local reload, offline notes and artifact; G3-U1-M3 grid interaction and G3-U1-M4 artifact flow also exercised. Other missions not individually verified. |
| 4 (16) | G4-U1-M1–M4, G4-U2-M1–M4, G4-U3-M1–M4, G4-U4-M1–M4 | Pass for all 16 | Representative mission route and shared engine/config tests only; other missions not individually verified. |
| 5 (13) | G5-U1-M1–M3, G5-U2-M1–M3, G5-U3-M1–M3, G5-U4-M1–M4 | Pass for all 13 | G5-U3-M1 sequence card labels, movement and no-undefined output tested in unit/component tests and Chrome. Other missions not individually verified. |
| 6 (14) | G6-U1-M1–M3, G6-U2-M1–M3, G6-U3-M1–M3, G6-U4-M1–M5 | Pass for all 14 | G6-U4-M3 decision-tree, threshold and neighbour-voting prototypes configured and run in Chrome; tests also enforce fresh computed results. A separate Grade 6 E2E subset passes, but not every mission. |

## Shared-component and engine evidence

- Playwright opens all **59 mission routes**, enters the practice step, and verifies that a worked example is visible. This is a route/content smoke check, not a full interaction or assessment audit for each mission.
- Sequence configurations: all configured cards have visible text and the worked answer passes the sequence evaluator.
- Worked-example resolver: all 59 configs are checked for populated steps, known generic-template strings and mapping to the mission task prompt where a generic stored template was replaced.
- Grade 6 prototypes: unit tests cover computed outcomes, stale configuration and unrun evaluation; browser testing exercised all three model choices.
- Curriculum schema/build checks: all 59 mission JSON files, 4 grades, 16 units, 59 IDs, 24 engines, weekly coverage and time allocation pass.
- Full Playwright suite: **27 passed, 0 failed, 3 skipped** across desktop and mobile Chromium. The three skips are desktop-only route/viewport/subpath sweeps on the mobile project. Passed flows include learner home, Grade 3 learning and storage fallback, Grade 3–4 activity sweep, G5 simulations, G6 capstone, offline reload and responsive/accessibility checks.

## Not yet verified for every mission

Correct/incorrect responses, hints, worksheet editing/printing, all assessment rules, local save/reload, media/assets, keyboard-only flows, touch alternatives, mobile/tablet layouts, reduced motion and storage-failure behaviour. A mission-by-mission browser test matrix is still required before release.
