# 06 | Quality assurance, acceptance and deployment

## Verification gate (must be executed, not just listed)
- Validate curriculum schema, unique IDs, grade/week coverage, term hours, screen-time math, engine ID resolution, lesson config presence, source preservation. Canonical map: 4 grades, 16 units, 59 mission blocks, 32 weeks per grade. Each mission maps to a digital activity, offline task, interactive worksheet, evidence and assessment. Verify all worksheet task types and answer keys, not just route existence.
- Test pure evaluators for representative correct/incorrect, boundaries, alternate valid solutions, invalid input, zero datasets, inconsistent IDs and repeated resets. Verify deterministic RNG and tests. Validate all lesson fixtures at build.
- Test navigation and real interactions with browser keyboard and mobile/touch: home → each grade → unit → every mission; core game completion and worksheets; open/reload saved progress; review; hint; skip/retry; return map; profile reset/guest; teacher print/export; invalid route and import. All 59 mission routes load without placeholder activity; at least one independent automated functional test for each type and config-specific fixture for each mission; manual teacher review every mission.
- Automated axe checks and human review for focus order, keyboard-only challenge, screen reader labels, 200% zoom, contrast, reduced motion, high-DPI low-end device and touch. Minimum targets and drag alternatives; no critical or serious accessibility violations unresolved. WCAG 2.2 AA target is a process, not a conformance guarantee until audit.
- Privacy: audit all production browser requests, no remote requests or external runtime endpoints, no permission requests (default), no analytics or secrets; check exports, corrupted storage, denied storage, shared lab mode and data reset. Verify no raw audio/images or personal details persisted.
- Browser test matrix: at minimum current Chromium, Firefox and Safari/WebKit where available, desktop and Android-like mobile, actual school baseline device when available. Report unavailable cases; never claim untested browsers passed.
- Offline test (if PWA offered): first complete preparation online using same-origin static resources, check status; simulate offline, reload, open all units and run each engine category including optional assets; inspect caches, test upgrade while work in progress, cache eviction/recovery. External internet disabled from start is different from offline host unreachable; both tested per scope.
- Performance budgets (proposed acceptance targets; measure on agreed reference device/network): mobile initial JS ≤300 KiB gzip (exclude lazy modules), first-route assets ≤1 MB transferred, core first usable view ≤3 seconds on a representative low-end device under agreed network conditions, no long UI freeze (worker or chunk heavy computation), 2D flows stable, avoid continuous animations, 3D lazy chunk/scene total ≤1.5 MB transfer on first use, target interactive ~30 FPS on baseline WebGL if enabled otherwise fallback. Record actual metrics; adjust only with rationale and user approval. Full offline package target ≤40 MB; warn before caching; prefer opt-in grade bundles if cache budget fails.
- Delight review: children can choose any companion without account, select four grade worlds, explore a new lesson, earn objective-based stickers, replay no-pressure variant, complete a worksheet without leaving app, and stop/pause without losing work or rewards. Confirm no decorative clutter, fake interactions, intrusive animation, timer pressure or reward gambling.

### Functional fixtures and invalid paths
| Test | Expected |
|---|---|
| Sequence alternate correct dependency order | Accepted if constraints satisfied; explain bad dependency |
| Grid right hits obstacle; down/right/right wins | Collision feedback, trace, successful legal goal |
| Repeat 4 vs 4 actions; invalid infinite loop | Same trace; evaluator bounded |
| If rain true/false | Both paths checked |
| Traffic walk + vehicle green | Invalid; only safe phase accepted |
| Binary 10101 and 8×8 wrong row length | 21; reject malformed rows |
| Moisture =29 vs =30; extremes | On/off per <30; clamp 0–100 |
| Missing/500°C and legitimate outlier | Flag reason, no blind deletion; immutable original |
| kNN train/test split and vote | Test IDs disjoint, deterministic predicted class; no labels read until evaluate; zero-data friendly |
| Biased/balanced same holdout | Correct counts, per-group denominators, final separate holdout |
| Kernel, weighted sum and next-word 3:1 | Correct computed values, no full LLM claim |
| Media and fact-check unresolved evidence | "Insufficient evidence" accepted where fixture supports |
| Capstone 49 vs 50 observations; 2 vs 3 risks | Shows unmet criterion rather than fabricating; teacher review remains required |
| Worksheet incomplete, draft, checked, resume, reset | Specific feedback, durable local state, no fake completion, reset only selected worksheet |
| Keyboard drag substitutes, non-WebGL | Equivalent learning criteria and accessible controls |
| Guest/storage blocked, malicious/corrupt import | App usable in-memory; safe rejection; no script execution or secret transmission |

### Release acceptance evidence
Require `docs/TEST-REPORT.md` listing commands, exact pass/fail counts, device/browser conditions and observed performance; actual screenshots (desktop/mobile), screen reader/keyboard review notes; curriculum coverage report (59/59 lesson configs and worksheets, 16 unit artifacts, 4 grade projects/showcases); asset license/alt-text manifest; `docs/DECISIONS.md` recording deviations and open questions; `docs/CHANGELOG.md`; local data privacy notice and user help; teacher guides; build output `dist/` verified on production preview. Mark unreached/untested features explicitly. No visual or learning effectiveness claim without testing.

## Static deployment guide for Antigravity
1. Freeze lockfile and versions; `npm ci` on clean checkout. Run typecheck/lint/unit/e2e/content validation; `npm run build`.
2. `npm run preview -- --host 127.0.0.1` (local verification only); open production-built app; test navigation across hash routes, refresh, all asset URLs, console errors and network log. Test deployment at intended root/subfolder with Vite base configured.
3. Package only `dist/` output for chosen static host (GitHub Pages or equivalent approved file hosting). For a school network, IT may serve static files locally; no backend logic. Do not expose repository files or raw research data. Ensure HTTPS if offline install/service worker enabled.
4. Test actual published URL only with permission. No user data sent to hosting application services, though normal host HTTP infrastructure may have access logs; review host privacy and policy independently. Static file hosting is still infrastructure.
5. Versioning: tag release, archive known-good dist, leave previous release rollback. Test curriculum/storage schema upgrades and stale offline cache. Publish update notes to teachers. No automatic production publish.

## Sources for implementation conventions (checked for this handoff)
- Google Antigravity Rules: https://antigravity.google/docs/rules/ (workspace-level AGENTS.md/rules)
- Google Antigravity Prompting: https://antigravity.google/docs/learn/prompting/
- Google Antigravity Browser use: https://antigravity.google/docs/browser/ (availability varies by edition/account; use browser if enabled, otherwise Playwright and screenshots)
- Google Antigravity Walkthrough: https://antigravity.google/docs/walkthrough/
- Vite Static Deployment: https://vite.dev/guide/static-deploy (dist output; preview for local inspection)
- W3C WCAG 2.2: https://www.w3.org/TR/WCAG22/ (accessibility criteria)
- MDN Cache API secure context: https://developer.mozilla.org/en-US/docs/Web/API/WorkerGlobalScope/caches
- Educational requirements: supplied content/source-curriculum.txt. All platform mechanics, names, budgets, assets, rubric and pilots are proposed design decisions, not evidence of a deployed site.
