# CT Quest — Accessibility & Inclusive Learning Report (WCAG 2.2 AA Target)

This report documents the implemented accessibility controls, executed automated and browser-level verification results, and explicitly identified manual assistive-technology checks that remain untested prior to production launch.

---

## 1. Accessibility Capabilities Implemented

| Requirement | Implementation in CT Quest | Verification Status |
|---|---|---|
| **Keyboard-accessible navigation & activities** | Semantic `<button>`, `<a>`, `<dialog>`/`role="dialog"`, skip-to-content link, visible `:focus-visible` outlines (`3px` high-contrast ring), Arrow-key + `Move Up`/`Move Down` reordering, keyboard grid movement, keyboard 3D rotation buttons, `Escape` closes Onboarding Tour | Verified via Playwright Chromium keyboard E2E (`e2e/phase2.spec.ts`, `e2e/phase6.spec.ts`, `e2e/phase7.spec.ts`) |
| **Non-drag alternatives** | Every drag/reorder/match/grid/flowchart task provides full tap-to-swap and `Move Up` / `Move Down` / button-click alternatives | Verified across all 24 engines & `WorksheetCanvas` |
| **Child-sized touch targets (44–48px)** | `--touch-min: 48px` on primary controls and interactive tiles (`src/styles/tokens.css`, `base.css`) | Verified on desktop (`1280×800`), mobile (`390×844`), and narrow (`320×640`) viewports |
| **Colour contrast & non-colour cues** | Warm high-legibility palette + user-toggleable **High Contrast** mode; all status indicators pair colour with icons and explicit text labels | Verified with `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag21aa`, `wcag22aa`) — **0 violations** |
| **Readable typography & text scaling** | Self-hosted `Atkinson Hyperlegible` (body) & `Nunito Sans` (headings); Settings supports **Standard**, **Large (+15%)**, and **Extra Large (+30%)** scaling | Verified at Extra Large + High Contrast + `320px` width in `e2e/phase7.spec.ts` |
| **200% zoom & 320px narrow mobile layout** | Fluid CSS grids and wrapping toolbars tested at `640×400` (200% zoom equivalent of `1280×800`) and `320×640` with horizontal overflow `≤ 4px` | Verified in `e2e/phase7.spec.ts` (desktop & mobile projects) |
| **Reduced motion (`prefers-reduced-motion`)** | Global `prefers-reduced-motion: reduce` CSS rules + explicit **Reduced Motion** toggle in Settings + static 3D camera when enabled | Verified with Playwright `emulateMedia({ reducedMotion: 'reduce' })` |
| **Accessible alternatives for charts, sims & 3D** | All charts, grids, kNN confusion matrices, and simulations include accessible HTML tables/text readouts; Selective 3D (`Selective3DView.tsx`) provides a 2D accessible view and automatic non-WebGL fallback | Verified with WebGL blocked in `e2e/phase6.spec.ts` |
| **Optional browser-local read-aloud** | `SpeakButton` (`src/features/audio/localSpeech.tsx`) uses browser-local Web Speech API (`en-IN`/`en-GB`) with equivalent full visible text always displayed; sound effects default to **OFF** | Verified in unit tests & DOM; live audio output requires manual speaker verification |
| **Zero time pressure & pause/replay** | No countdown timers, streaks, or retry penalties; Watch & Learn supports Play, Pause, Step, and Replay at any time | Verified across all 59 missions |

---

## 2. Executed Automated Axe-Core Audits (Chromium Playwright)

All automated accessibility checks ran against the production `vite preview` bundle (`dist/`) using `@axe-core/playwright` with tags `['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']`:

| Route / Flow Audited | Desktop (`1280×800`) | Mobile (`390×844`) | Narrow (`320×640`) + High Contrast + Extra Large |
|---|---|---|---|
| Home (`/#/`) & Grade 3 Hub (`/#/grade/3`) | 0 violations | 0 violations | 0 violations |
| Mission `G3-U1-M1` (8-Stage Self-Paced + Worksheet) | 0 violations | 0 violations | 0 violations |
| Mission `G3-U1-M3` & `G3-U1-M4` (Grid & Flowchart) | 0 violations | 0 violations | — |
| Grade 4 Engines (`traffic`, `binary`, `media-check`, `rule-vs-example`) | 0 violations | 0 violations | — |
| Grade 5 Engines (`irrigation`, `data-clean`, local kNN `classifier`, `fairness`) | 0 violations | 0 violations | — |
| Grade 6 Engines (`pixels-edges`, `neural`, `text-predict`, `fact-check`, `capstone`) | 0 violations | 0 violations | — |
| Settings (`/#/settings`), Teacher Guide (`/#/teacher`), Portfolio (`/#/portfolio`) | 0 violations | 0 violations | — |
| Selective 3D enabled & WebGL-disabled 2D fallback (`G5-U2-M1`, `G6-U1-M3`) | 0 violations | 0 violations | — |

---

## 3. Explicitly Untested Accessibility Environments (Required Before Public Release)

Automated axe-core checks catch structural and contrast issues reliably, but cannot replace real assistive-technology testing. The following remain **untested** as of Phase 7 and must be evaluated during school pilot / Phase 8 QA:

1. **Manual screen-reader walkthroughs:** macOS VoiceOver (Safari), Windows NVDA (Firefox/Chrome), ChromeVox (Chromebook), and Android TalkBack.
2. **Non-Chromium browsers:** Firefox and Safari/WebKit (especially Web Speech voice availability and native print preview layout).
3. **Physical low-end school hardware:** Touch precision on small Android tablets and low-DPI budget Chromebooks.
4. **Child comprehension testing:** Observing actual Grades 3–6 learners navigating `OnboardingModal`, `WatchAndLearnCard`, and `HintLadderBox` without adult prompting.
