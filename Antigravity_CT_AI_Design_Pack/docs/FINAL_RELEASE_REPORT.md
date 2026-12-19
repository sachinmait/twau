# CT Quest — Final Release Report (`v1.0.0-rc1`)

**Release Date:** 2026-12-19  
**Application Root:** `Antigravity_CT_AI_Design_Pack/`  
**Repository:** `https://github.com/sachinmait/twau`  
**Deployment Status:** Packaged & verified locally — **not published to any live host** until explicit stakeholder approval.

---

## 1. Release Package Contents (Section 9.1)

| Deliverable | Path | Verification |
|---|---|---|
| Verified static production build (`53` files, `1867.0 KiB`) | `Antigravity_CT_AI_Design_Pack/dist/` | Built cleanly in `1.75s` with `vite build` |
| Packaged static release archive | `Antigravity_CT_AI_Design_Pack/release/ct-quest-v1.0.0-dist.tar.gz` | Verified tarball of `dist/` ready for any static host |
| Clean reproducible source archive | `Antigravity_CT_AI_Design_Pack/release/ct-quest-v1.0.0-source.tar.gz` | Excludes `node_modules/`, `test-results/`, `.git/` |
| Asset, font & icon manifest | `docs/ASSET-MANIFEST.md` | 9 original SVGs + SIL OFL fonts (`Atkinson Hyperlegible`, `Fredoka`, `Nunito Sans`) + ISC `lucide-react` + CC BY 4.0 / MIT Font Awesome Free SVGs |
| Canonical curriculum & mission manifest | `content/curriculum-map.json` + `src/data/missions/g3..g6/*.json` | 4 grades, 16 units, 59 missions, 24 engines validated by `validate_curriculum.py` + Ajv Draft 2020-12 |
| Release QA & Pedagogical Reports | `docs/RELEASE_QA_REPORT.md`, `docs/PEDAGOGICAL_AUDIT_REPORT.md`, `docs/MISSION_TEST_MATRIX.md`, `docs/TEST-REPORT.md` | 60/60 Vitest tests + 27/27 active Playwright E2E tests (0 failed) |
| Accessibility, Privacy & Offline Reports | `docs/ACCESSIBILITY_REPORT.md`, `docs/LOCAL_STORAGE_AND_PRIVACY_GUIDE.md`, `docs/OFFLINE_READINESS_REPORT.md`, `docs/WORKSHEET_COVERAGE_MATRIX.md` | 0 axe WCAG 2.2 AA violations; real Chromium offline reload verified |
| Deployment, Authoring & Quickstart Guides | `docs/DEPLOYMENT_GUIDE.md`, `docs/CONTENT_AUTHORING_GUIDE.md`, `docs/LEARNER_QUICKSTART.md`, `docs/TEACHER_PARENT_QUICKSTART.md` | Root & subpath static hosting; complete worked authoring example |
| Educational Research Pilot & Roadmap | `docs/RESEARCH_PILOT_PROTOCOL.md`, `docs/RESEARCH_INSTRUMENTS.md`, `docs/FUTURE_DEVELOPMENT_ROADMAP.md`, `docs/KNOWN_LIMITATIONS.md` | Zero tracking; requires institutional/guardian approvals before any pilot |

---

## 2. Runtime Dependencies & Versions (`package.json` / `package-lock.json`)

### Shipped Runtime Dependencies (Bundled Locally into `dist/`)
| Package | Version | Purpose | License |
|---|---|---|---|
| `react` / `react-dom` | `19.3.1` | Static SPA component runtime | MIT |
| `react-router-dom` | `7.18.8` | Hash-based static routing (`/#/…`) | MIT |
| `lucide-react` | `0.487.0` | Tree-shaken UI SVG icons | ISC |
| `@fortawesome/fontawesome-svg-core` | `^7.x` (locked) | Tree-shaken SVG icon core | MIT |
| `@fortawesome/free-solid-svg-icons` | `^7.x` (locked) | Kid-friendly grade & badge SVG icons | CC BY 4.0 / MIT |
| `@fortawesome/react-fontawesome` | `^3.x` (locked) | React wrapper for local FA SVGs | MIT |
| `@fontsource/atkinson-hyperlegible` | `5.3.1` | Self-hosted legible body font | SIL OFL 1.1 |
| `@fontsource/fredoka` | `^5.x` (locked) | Self-hosted rounded display heading font (Home & Grades 3–4) | SIL OFL 1.1 |
| `@fontsource/nunito-sans` | `5.3.1` | Self-hosted heading font (Grades 5–6 & fallback) | SIL OFL 1.1 |

### Development & Verification Tooling (Never Shipped in `dist/`)
- `vite@6.4.6`, `@vitejs/plugin-react@4.7.0`, `typescript@5.9.3`
- `eslint@9.39.5`, `typescript-eslint@8.76.0`, `eslint-plugin-jsx-a11y@6.10.2`, `eslint-plugin-react-hooks@5.2.0`
- `ajv@8.20.0`, `ajv-formats@3.0.1`
- `vitest@3.2.7`, `@testing-library/react@16.3.3`, `@testing-library/jest-dom@6.9.1`, `jsdom@26.1.0`
- `@playwright/test@1.66.1`, `@axe-core/playwright@4.14.1`

### Final Verified Bundle Footprint (`dist/`)
- **Total `dist/` size:** `1867.0 KiB` (~1.82 MiB across 53 files including self-hosted Fredoka, Nunito Sans, and Atkinson Hyperlegible fonts)
- **Initial JS (gzip):** `222.2 KiB` (`index` `104.36 KiB` + `react-vendor` `83.17 KiB` + `icons-vendor` `34.67 KiB`) — within `≤ 300 KiB` budget
- **CSS (gzip):** `25.33 KiB`
- **Lazy-loaded Selective 3D chunk (gzip):** `1.81 KiB`
- **Zero backend, zero SSR, zero external CDN requests, zero analytics, zero runtime secrets.**

---

## 3. Reproducible Build Instructions

Tested on Node `v25.9.0`, npm `11.12.1`, Python `3.9.6`:

```bash
cd Antigravity_CT_AI_Design_Pack
npm ci
python3 tools/validate_curriculum.py
node tools/validate_configs.mjs
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

Serve the built static folder locally to inspect:

```bash
npm run preview -- --host 127.0.0.1 --port 4173
```

---

## 4. Upgrade & Rollback Runbook

### Safe Static Upgrades (Preserving Learner Progress)
1. **Learner data lives in `localStorage['ct-quest-state-v1']`**, completely separate from static files and Service Worker caches.
2. When releasing an updated build, increment `ACTIVE_CACHE` in `public/sw.js` (e.g., `ct-quest-offline-v2`). On activation, the Service Worker automatically purges old `ct-quest-offline-*` caches without touching `localStorage`.
3. If `ProgressEnvelope` fields ever change in a future major version, increment `schemaVersion` in `src/features/progress/storage.ts` and add a pure migration function converting `v1 -> v2` before writing back.

### Zero-Downtime Rollback
1. Replace the static host directory contents with the previous verified `ct-quest-vX.Y.Z-dist.tar.gz` archive (or revert the GitHub Pages / Cloudflare Pages deployment commit).
2. No database rollback, server restart, or schema downgrade is required because CT Quest is 100% static files.
3. Learners who enabled opt-in Offline Mode can refresh once online or click **Settings -> Clear Offline Cache** (which preserves all saved `localStorage` work) to load the rolled-back build immediately.

---

## 5. Known Limitations & Mandatory Pre-Launch Governance

Full details are documented in [KNOWN_LIMITATIONS.md](./KNOWN_LIMITATIONS.md):
- Verified in headless Chromium (desktop/mobile/320–1440px/offline/subpath); **Safari/WebKit, Firefox, physical low-end school devices, and manual screen-reader checks (VoiceOver, NVDA, ChromeVox, TalkBack)** remain untested prior to school deployment.
- Independent schoolteacher editorial sign-off (`U-06`) and ethics/consent-approved pilot observation (`U-08`) are required before claiming validated learning gains.
