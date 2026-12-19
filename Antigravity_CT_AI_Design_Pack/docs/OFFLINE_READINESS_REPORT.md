# CT Quest — Opt-In Offline Readiness Report (PWA Same-Origin Cache)

CT Quest includes an **opt-in** same-origin Progressive Web App (PWA) cache so schools and learners with intermittent internet can prepare the application for fully offline study while keeping all learner data strictly local.

---

## 1. Architecture & Same-Origin Constraints

| Component | File | Responsibility |
|---|---|---|
| **Web App Manifest** | `public/manifest.webmanifest` (linked in `index.html`) | Declares standalone display metadata, theme colour (`#176b4d`), and relative start URL (`./`). |
| **Build-Time Asset Manifest** | `vite.config.ts` (`offlineManifestPlugin`) -> `dist/offline-manifest.json` | Enumerates every built same-origin file inside `dist/` (`./`, `./index.html`, `./manifest.webmanifest`, all JS chunks including lazy `Selective3DView`, CSS, and local `.woff`/`.woff2` fonts — **41 files** in the current build). |
| **Same-Origin Service Worker** | `public/sw.js` | Installs on user opt-in only, precaches `offline-manifest.json` into `ct-quest-offline-v1` using resolved same-origin URLs, ignores all cross-origin requests, serves cache-first with `ignoreSearch` + `ignoreVary`, and falls back to `./index.html` for offline navigations. |
| **Client Controls & Status UI** | `src/features/offline/offlineManager.ts`, `src/app/pages/SettingsPage.tsx` | Exposes **Prepare Offline Mode** and **Clear Offline Cache** buttons with live status (`not-prepared`, `preparing`, `ready`, `unsupported`, `error`). |

### Data Safety Across Cache Clears & App Updates
- **Learner progress is never stored inside Cache Storage:** All worksheets, drafts, aliases, and Learning Passport records stay in `localStorage['ct-quest-state-v1']`.
- **Safe updates:** When a future release increments `ACTIVE_CACHE` in `public/sw.js`, the `activate` handler deletes older `ct-quest-offline-*` caches without touching `localStorage`.
- **Clear Offline Cache:** Clicking **Clear Offline Cache** unregisters the Service Worker and removes cached app files while explicitly preserving `localStorage` progress.

---

## 2. Actual Offline Verification Results (Playwright `context.setOffline(true)`)

Executed against the built static production preview (`npm run preview` at `http://127.0.0.1:4173`) in `e2e/phase7.spec.ts` on both **Desktop Chromium (`1280×800`)** and **Mobile Chromium (`390×844`)**:

1. Opened `/#/settings` online and clicked **Prepare Offline Mode**.
2. Confirmed status pill transitioned to `Offline status: ready` and confirmation banner reported `41 same-origin app files cached locally`.
3. Enabled hard browser offline mode via Playwright `await context.setOffline(true)`.
4. Executed full document reload (`await page.reload()`) on `/#/settings` -> rendered cleanly from Service Worker cache with zero page errors.
5. Navigated offline to Grade 3 Mission 1 (`/#/mission/G3-U1-M1`) -> full 8-stage self-paced mission, companion SVGs, fonts, and interactive worksheet rendered cleanly offline.
6. Navigated offline to Grade 5 Local ML Lab (`/#/mission/G5-U3-M2`) -> full browser-local kNN classifier and local specimen dataset rendered cleanly offline.

**Result:** PASS on both `desktop-chromium` (`630ms`) and `mobile-chromium` (`768ms`).

---

## 3. Honest Scope Limits & Untested Offline Scenarios

Do not advertise capabilities beyond what was verified above:

1. **Requires HTTPS or `localhost`/`127.0.0.1`:** Browsers disable Service Workers over plain HTTP (`http://192.168.x.x`) and `file://` URLs. On plain-HTTP school LANs, CT Quest still runs cleanly with external internet blocked, and Settings displays `Offline status: unsupported` gracefully without errors.
2. **Private / Incognito browser sessions:** Some browsers restrict or evict Cache Storage and `localStorage` when private windows close.
3. **Untested browsers & OS install flows:** Actual offline reload was verified in Chromium (Desktop & Mobile Playwright profiles). Offline caching and *"Add to Home Screen"* installation on **Safari (iOS/macOS)**, **Firefox**, and **low-storage Android devices** have **not** been tested yet and should be verified on target school devices before promising offline PWA support on those platforms.
4. **Web Speech read-aloud voices offline:** Browser-local Web Speech synthesis depends on locally installed OS voices; some browsers/OSes require an OS voice pack to speak offline, though full readable text is always present.
