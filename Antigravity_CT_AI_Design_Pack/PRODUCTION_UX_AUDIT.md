# Production UX audit

## Status

**Local refinement complete for review; not approved for release.** The deployed URL was not reachable from this session, so browser inspection used the local static production build. No deployment was attempted.

## Changes made

- **Learner home:** prioritises a short companion greeting, four grade worlds, conditional Continue Learning, and secondary teacher/parent and preferences links.
- **Grade and unit journeys:** learner cards focus on title, concise description, progress, and a clear action; curriculum administration stays in the source data and teacher resources.
- **Mission shell:** removes visible mission/task codes and phase labels from the learner task headers, reduces repeated role and implementation copy, and uses shorter step labels.
- **Learning Passport:** foregrounds skills, projects, recent activity and next activity, with grade selection and a first-stamp empty state.
- **Preferences:** replaces technical backup and identity terms with familiar learner language and keeps privacy explanations concise.
- **Reusable activities:** removes internal task identifiers from 29 worksheet headers; makes the G5 sequence and G6 prototype activities easier to read.
- **Production details:** adds a local favicon to avoid a missing browser icon request.

## Findings and severity

| Severity | Finding | Status |
|---|---|---|
| Critical | G5-U3-M1 sequence cards used `label` while the reusable activity reads `text`, producing blank cards and undefined movement labels. | Fixed in mission data; automated and browser interaction checks pass. |
| Major | G6-U4-M3 accepted written expected/actual text without a computed prototype run. | Fixed; three prototype approaches were configured, executed and observed in Chrome. |
| Major | Generic worked-example templates appeared across many missions. | Learner output now derives an example from the configured activity; all 59 configurations are covered by a regression test. The complete editorial review of every explanation, hint and reflection remains open. |
| Major | A full 59-mission, multi-device interaction audit is not demonstrated by route rendering or schema validation alone. | Open validation gap; this handoff does not claim that audit is complete. |
| Minor | Worksheet headers exposed internal task codes and several technical/administrative names. | Removed from reusable task headers and simplified in the reviewed G5/G6 activities. |
| Minor | The app requested a missing favicon. | Fixed with a locally bundled SVG favicon. |
| Optional | Tablet, storage-failure, zoom, contrast, reduced-motion and offline behaviour need review against the final visual experience. | Existing automated coverage exercises some cases; the full matrix is not complete. |

## Browser and build evidence

- Production build and curriculum/config validation pass.
- The full Playwright suite passes: 27 tests across desktop and mobile Chromium, with 3 desktop-only release sweeps skipped on the mobile project.
- The suite smoke-checks all 59 mission routes and the worked-example step, plus Grade 3–6 representative journeys, the G5 data/classifier interactions, the G6 capstone, offline reload, responsive viewports, storage fallback and accessibility assertions.
- The G5 sequence and G6 prototype were also exercised directly in headless Chrome. The sequence cards were named and movable; decision-tree, threshold and neighbour-voting simulations returned computed outcomes.
- Passing a route and worked-example smoke check does not establish that every control, answer path, hint and assessment across all 59 missions has been fully verified; see `MISSION_FUNCTIONAL_COVERAGE.md`.

## Screenshot comparison

Captured at 1280 × 900 in Chrome against the clean pre-change commit and the local production preview:

- Before home: [`screenshots/before-home.png`](screenshots/before-home.png)
- After home: [`screenshots/after-home.png`](screenshots/after-home.png)
- Before G5 sequence activity: [`screenshots/before-g5-sequence.png`](screenshots/before-g5-sequence.png)
- After G5 sequence activity: [`screenshots/after-g5-sequence.png`](screenshots/after-g5-sequence.png)
- After G6 prototype results: [`screenshots/after-g6-prototype.png`](screenshots/after-g6-prototype.png)

The before images are from a clean source worktree at the pre-change commit, not a capture of the unreachable deployed host.
