# CT Quest — Known Limitations, Untested Scope & Pre-Launch Checklist

In accordance with independent QA standards, this document explicitly records every untested environment, browser/platform constraint, and human governance sign-off required before broad public or school deployment.

---

## 1. Untested Browsers, Operating Systems & Hardware

Automated E2E verification (`27 passed, 0 failed`) ran in headless **Chromium** (Playwright Desktop `1280×800`, Mobile `390×844`, and `320/768/1024/1440px` viewports) on macOS. The following environments have **not** been tested yet:

1. **Safari & WebKit (macOS and iOS/iPadOS):** Layout, Service Worker offline reload, Cache Storage persistence, A4 print CSS pagination, and local Web Speech voices.
2. **Mozilla Firefox (Windows, Linux, macOS):** Service Worker lifecycle, font rendering, focus rings, and native print preview.
3. **Physical school hardware:** Low-RAM budget Android tablets, entry-level Chromebooks, and older Windows lab desktops (touch responsiveness and real cold-start load timing).

---

## 2. Untested Manual Assistive Technologies

Automated `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) returned **0 violations** across all audited routes, High Contrast, Extra Large text, `320px`, `768px`, and `prefers-reduced-motion`. However, automated checks do **not** replace manual screen-reader evaluation:

- **Untested screen readers:** macOS VoiceOver, Windows NVDA, ChromeVox, and Android TalkBack.
- **Untested live speech synthesis output:** `SpeakButton` uses browser-local Web Speech API (`window.speechSynthesis`); voice availability and Indian English (`en-IN`/`en-GB`) pronunciation vary by operating system and installed local voice packs. Equivalent readable text is always visible.

---

## 3. Platform & Offline Mode Boundaries

- **Local-only browser storage:** Progress stays inside `localStorage['ct-quest-state-v1']` on the current browser and device. Clearing browser site data erases local progress unless exported via Settings (`Export JSON Backup (v1)`).
- **HTTPS / `localhost` required for opt-in PWA offline mode:** Browsers disable Service Workers on plain HTTP LAN servers (`http://192.168.x.x`) and `file://` URLs. Core gameplay still works over plain HTTP with external internet blocked; Settings reports `Offline status: unsupported` cleanly.
- **Private / Incognito sessions:** Browsers may evict `localStorage` and Cache Storage when private windows close.
- **Teacher Mode is not authenticated security:** `/#/teacher` is an open local facilitation view, not a password-protected admin portal or institutional gradebook.
- **Clean CI install check (`npm ci`):** Dependency tree and `package-lock.json` integrity were verified locally (`npm ls --depth=0`), while destructive `npm ci` was avoided in the offline sandbox to preserve local `node_modules`. Execute a fresh `npm ci && npm run build && npm run test` in a clean CI runner prior to deployment.

---

## 4. Mandatory Human Governance & Stakeholder Sign-Offs Before Launch

Tracked from `docs/DECISIONS.md` (`U-01`–`U-08`):

1. **Teacher & Subject-Matter Review (`U-06`):** Independent Indian schoolteacher review of all 59 mission answer keys, misconceptions, rubrics, fictional media/fact-check cards, and Grade 5 local specimen sets.
2. **Real Child Pilot Observation (`U-08`):** Small supervised classroom pilot with real Grades 3–6 children (with formal school/guardian consent and zero telemetry) to observe genuine comprehension of onboarding, Watch & Learn, and Need Help controls.
3. **Final Branding, Language & Host Selection (`U-01`, `U-02`, `U-07`):** Confirm final platform name/branding, any future reviewed regional-language packs (currently British English `en-IN`/`en-GB`), and exact static host/URL (`base: './'` already verified under both root `/` and `/ct-quest/`).
