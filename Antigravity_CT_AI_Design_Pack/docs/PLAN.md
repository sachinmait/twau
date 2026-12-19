# CT Quest — Master Implementation Plan (Living)

**Status:** Phase 9 Complete (`v1.0.0-rc1`) — Packaged, Verified, Pushed to GitHub (`https://github.com/sachinmait/twau`); Awaiting Explicit Stakeholder Approval Before Any Live Hosting Deployment  
**App Root:** `Antigravity_CT_AI_Design_Pack/`  
**Curriculum Baseline:** `content/curriculum-map.json` (`schemaVersion: 1`, `curriculumVersion: 1.0.0-proposed`) anchored to `content/source-curriculum.txt`  
**Verified Baseline:** `python3 tools/validate_curriculum.py` → PASS (4 grades, 16 units, 59 missions, 24 engines, exact week/hour/screen-time arithmetic, 2/4 synthetic kNN fixture) + `node tools/validate_configs.mjs` → PASS (59/59 Ajv Draft 2020-12 configs).  
**Detected Local Tooling:** Node `v25.9.0`, npm `11.12.1`, Python `3.9.6`.

---

## 1. Architecture & Zero-Backend Verification

### 1.1 Static-Only Single-Page Architecture
CT Quest builds at development/CI time via Vite + React + TypeScript (strict) into a single self-contained static directory (`dist/`). Static hosting serves files only—no application server, SSR, API routes, serverless functions, database, authentication, cloud AI/LLM APIs, telemetry/analytics SDKs, remote embeddings, or external font/image/script CDNs.

```text
BUILD TIME (local/CI only):
  content/ + schemas/ + src/ + local assets/fonts -> Vite build -> dist/
                                                                     |
STATIC HOST (files only: GitHub Pages / school static HTTP(S))       |
  dist/index.html + hashed JS/CSS chunks + local SVG/WebP/PNG +      |
  local WOFF2 fonts + validated curriculum JSON + local datasets     v
--------------------------------------------------------------------------
BROWSER RUNTIME (strictly same-origin; playable with external internet blocked)
  +----------------------------------------------------------------------+
  | AppShell (HashRouter, Theme/Grade World, ErrorBoundary, A11y Skip)   |
  |   -> Curriculum Registry (typed loader from content/curriculum-map)  |
  |   -> MissionShell (Connect/Offline/Play/Challenge/Reflect/Artifact)  |
  |       -> Engine Registry (24 pure state-machine + evaluator engines) |
  |       -> WorksheetCanvas (15 typed interactive task renderers)       |
  |       -> Local ML Module (pure TS kNN, Sobel/edge, weighted votes,   |
  |                           BoW classifier, corpus Markov counts)      |
  |       -> Optional Lazy 3D (R3F/Three.js, WebGL fallback to 2D)       |
  |   -> Local Progress & Draft Service (localStorage + optional IDB)    |
  |       -> Guest / Storage-Denied in-memory fallback                   |
  |       -> Versioned JSON export/import + formula-safe CSV export      |
  |       -> Printable A4 CSS views (worksheets, teacher cards, report)  |
  |   -> Optional Opt-In Verified PWA Cache (HTTPS/localhost only)       |
  +----------------------------------------------------------------------+
  ZERO outbound network calls | ZERO accounts | ZERO PII | ZERO telemetry
```

### 1.2 Zero-Backend Compliance Matrix
| Prohibited Category | Architectural Enforcement | Verification Gate |
|---|---|---|
| Backend / SSR / API / DB / Auth | Vite SPA build only (`dist/`); no server entrypoints, no login endpoints | `dist/` file audit + Playwright network log |
| Cloud AI / LLM / Remote ML | Pure TS kNN, Sobel, neural vote, BoW, corpus counts run 100% in browser | Network monitor + external-internet-blocked E2E |
| Remote Fonts / CDNs / Assets | All fonts (`.woff2`), illustrations (`.svg`/`.webp`/`.png`), datasets local & base-aware (`import.meta.env.BASE_URL` or Vite static imports) | CSP check + Playwright zero-third-party-request assertion |
| Analytics / Telemetry / Cookies | No SDKs, no beacons, no tracking cookies, no keystroke/time surveillance | Dependency graph audit + network log |
| Secrets / Env Credentials | Zero runtime secrets; `.env` unused at runtime | Build output scan |

### 1.3 Proposed Repository Layout (under `Antigravity_CT_AI_Design_Pack/`)
Existing design pack directories (`content/`, `docs/`, `prompts/`, `schemas/`, `tools/`, `AGENTS.md`, `README.md`) remain intact and authoritative. New application source and config will live cleanly alongside them:

```text
Antigravity_CT_AI_Design_Pack/
  AGENTS.md                       # Preserved unchanged
  README.md                       # Preserved unchanged
  content/                        # Preserved authoritative curriculum & fixtures
    source-curriculum.txt
    curriculum-map.json
    mission-example.json
    sample-classifier.json
    sample-data.csv
  schemas/
    curriculum.schema.json        # Preserved canonical map schema
    mission-config.schema.json    # NEW: strict schema for 59 mission/worksheet configs
    progress-bundle.schema.json   # NEW: strict schema for JSON export/import validation
  docs/
    01-..06-*.md, PACK-VALIDATION.txt
    PLAN.md                       # Living plan (this file)
    DECISIONS.md                  # Living decision & ambiguity log
    ASSET-MANIFEST.md             # Phase 1+: source, license, attribution, alt text
    TEST-REPORT.md                # Phase 8: exact test outputs, screenshots, gaps
    CHANGELOG.md                  # Phase 1+: phasewise release notes
  prompts/                        # Preserved unchanged
  tools/
    validate_curriculum.py        # Preserved unchanged
    validate_configs.mjs          # Phase 1+: Ajv validation of all mission/worksheet configs
  public/
    manifest.webmanifest          # Phase 7 (only if PWA approved)
  src/
    main.tsx
    app/                          # AppRouter (HashRouter), AppShell, ErrorBoundary, ThemeProvider
    assets/                       # Locally bundled fonts, SVG/WebP worlds, 4 companion sheets, G5 object sets
    components/                   # Accessible primitives (Button, Card, Dialog, LiveRegion, StepRail, PrintFrame)
    data/
      curriculum.ts               # Typed importer bound directly to content/curriculum-map.json
      missions/                   # Per-grade/unit typed JSON configs (g3/, g4/, g5/, g6/ -> 59 files)
      datasets/                   # Curated local non-personal G5/G6 image metadata, waveforms, corpora, source cards
    features/
      curriculum/                 # Selectors, grade/term/unit hubs, deterministic replay rotation
      missions/                   # MissionShell, step orchestration, hint ladder, companion dialogue
      worksheets/                 # WorksheetCanvas, WorksheetSession reducer, 15 task renderers, ReviewMyWork, A4 print
      engines/                    # Engine<Config,State,Action> contract + registry + 24 engine subfolders
      ml/                         # Pure TS kNN, image/signal feature extractors, Sobel, weighted neural, BoW, Markov, optional Worker
      three/                      # Phase 6 optional lazy-loaded 3D viewers (irrigation cutaway, neural layers) + 2D fallback
      companions/                 # Tara, Binni, Kiko, Nila state, expression switcher, authored lines, passport stickers
      progress/                   # localStorage/IDB adapter, guest mode, migration, cross-tab conflict detection, export/import
      teacher/                    # Teacher corner, print cards, answer keys, local review marking, projection mode
      portfolio/                  # Skill passport, earned stamps, artifact showcase, safe JSON/CSV export
      settings/                   # Alias/guest, font size, reduced motion, contrast, audio (default off), offline prep, clear data
    styles/                       # tokens.css, themes.css, base.css, print.css, reduced-motion.css
    tests/                        # Unit/component tests (Vitest + RTL)
  e2e/                            # Playwright E2E + axe accessibility + network-block + offline specs
  index.html
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts
  eslint.config.js
  playwright.config.ts
  dist/                           # Generated static production bundle (gitignored/packaged for release)
```

---

## 2. Route Map (Static-Host Compatible)

All routes use React Router `HashRouter` (`/#/…`) so deep links, browser back/forward, and reloads work on any static host (including subpath deployments such as `/ct-quest/`) without server rewrite rules.

| Route | View | Purpose & Key States |
|---|---|---|
| `/#/` | Home ("Quest Trail") | Companion selector (Tara/Binni/Kiko/Nila), 4 illustrated grade-world cards, "Continue where you left off" (only if saved progress exists), growing skill passport preview, deterministic optional "Try something new" challenge, Guest/Alias notice |
| `/#/grade/:grade` | Grade Hub (`3`–`6`) | Term 1 / Term 2 toggle, 4 illustrated unit landmark cards with week spans, total/plugged/unplugged hours, progress badges (`not-started`, `in-progress`, `digital-complete`, `artifact-pending`, `reviewed`), local-only storage reminder |
| `/#/grade/:grade/unit/:unitId` | Unit Hub (`3.1`–`6.4`) | Chronological mission cards (`G3-U1-M1`…), objectives, suggested plugged vs. unplugged minutes, offline materials overview, unit capstone/artifact status |
| `/#/mission/:missionId` | Mission Player (`G3-U1-M1`..`G6-U4-M5`) | `MissionShell` step rail (`Connect` → `Offline` → `Play` → `Challenge` → `Reflect` → `Artifact`), Guided vs. Independent toggle, hint ladder, pause/resume, interactive `WorksheetCanvas`, "Review my work" view, optional A4 print, optional replay variant |
| `/#/teacher` | Teacher Corner | Filter by grade/unit/mission, printable A4 teacher cards & offline worksheets, learning objectives, low-cost materials, facilitator steps, answer keys & valid alternatives, misconceptions, differentiation/no-device options, local-only review confirmation (explicitly labeled not secure auth), projection mode toggle |
| `/#/portfolio` | Local Portfolio & Skill Passport | Earned unit skill stamps, cosmetic notebook stickers, mission evidence table, printable A4 portfolio summary, versioned JSON export/import (with preview + merge/replace), safe CSV export, explicit local-only warning |
| `/#/settings` | Settings & Privacy Help | Local alias / Guest mode switcher, font size scale, high-contrast option, reduced motion toggle, sound effects toggle (default OFF), storage health indicator, opt-in Offline Preparation panel (Phase 7 if approved), "What we store" plain-language notice, Clear Local Data (separated confirmation) |
| `/#/*` (or invalid `:grade`/`:unitId`/`:missionId`) | Local Not-Found State | Friendly illustrated recovery page with safe links back to Home and Grade Hubs; never crashes or blanks out |

---

## 3. Engine Registry & Interactive Worksheet System

### 3.1 Pure Engine Contract
Every engine implements a pure, deterministic state machine completely decoupled from React rendering:
```ts
export interface Engine<TConfig, TState, TAction> {
  id: EngineId;
  init(config: TConfig, seed: number): TState;
  reduce(state: TState, action: TAction): TState; // capped undo stack, bounded execution
  evaluate(state: TState, config: TConfig): EngineResult;
  reset(config: TConfig, seed: number): TState;
  serialize(state: TState): unknown;
}
```
- **Pure Evaluators:** No DOM reads, no `Math.random()` (seeded PRNG only), no timers for correctness, explicit objective check IDs, specific explanatory feedback on failure without clearing learner inputs, and distinction between `assisted` vs. `independent` success.
- **Shared Primitives:** Selection-pair matcher, accessible reorder list (pointer + keyboard arrows + move-up/down + tap-to-slot), stepped grid canvas with semantic controls, editable data table + SVG chart synced to one source state, decision-tree node editor, and A4 print serializer.

### 3.2 Complete 24-Engine Registry
| # | Engine ID | Core Learner Interaction | Pure Evaluator & Invariants | Used In (Mission Count) |
|---|---|---|---|---|
| 1 | `sequence` | Order/split task cards; repair scrambled steps; build flowchart | Prerequisite DAG constraints (`requiresBefore`) + explicit valid orders; valid cycle rotations only when configured | G3-U1-M1, M2, M4 (3) |
| 2 | `grid` | Program arrow steps, step/run/pause, debug obstacle collisions | Deterministic board interpreter (`y` downward or explicitly labeled), bounds/obstacle/step-cap checks, full path trace | G3-U1-M3 (1) |
| 3 | `sort-pattern` | Group objects by feature tags; extend textile/rangoli/number patterns | Attribute rule predicate validation, explicit multi-label/ambiguous handling, pattern rule verification | G3-U2-M1, M2 (2) |
| 4 | `tree` | Construct Yes/No question nodes & leaves; test unseen items | Acyclic complete binary tree check, deterministic traversal, unseen test-set accuracy & mismatch highlight | G3-U2-M3 (1) |
| 5 | `ipo` | Map sensor → processing rule → output; compare manual vs sensor devices | Scenario-to-IPO relation validation; explicitly separates sensor automation from AI/sentience | G3-U3-M1, M2 (2) |
| 6 | `blocks` | Arrange event, repeat, if-then-else, variable blocks; inspect trace | Typed mini-AST interpreter (zero `eval`/JS execution), repeat cap (≤100), step budget, trace equivalence check | G3-U3-M3, G4-U1-M1, M2, M3 (4) |
| 7 | `privacy` | Sort fictional private/public items; evaluate feelings/kindness/routine | Contextual scenario rubrics; no real PII requested; routine clock is reflective, never punitive | G3-U4-M1, M2, M3, G4-U4-M3 (4) |
| 8 | `traffic` | Configure traffic/pedestrian conditional phases & test requests | Finite state machine prohibiting simultaneous vehicle-green + pedestrian-walk; verifies safe stop transition | G4-U1-M4 (1) |
| 9 | `binary` | Toggle 5-bit weights (16/8/4/2/1); encode/decode 8×8 pixel grids | Exact binary-to-decimal (0–31, scope 1–31 with 0 explained); strict 8×8 row length & bit validation | G4-U2-M1, M2, M4 (3) |
| 10 | `chart` | Enter non-identifying tallies/audit tables; plot bars/lines; state trends | Numeric/unit validation, computed count/sum/mean checked against synced SVG chart + accessible data table | G4-U2-M3, G5-U2-M1, M3 (3) |
| 11 | `rule-vs-example` | Test rigid rules ("can fly") vs sample learner on exceptions (penguin/bat) | Evaluates rule counterexamples vs deterministic attribute-based sample learner; highlights single-feature limits | G4-U3-M1, M2 (2) |
| 12 | `classifier` | Select training examples, fit real local model, test locked holdout | Pure TS kNN (G5/G6) & labeled quality/dataset explorer (G4); disjoint train/test ID check, confusion matrix, vote score | G4-U3-M3, M4, G5-U3-M1, M2, M3, G6-U1-M3 (6) |
| 13 | `media-check` | Inspect fictional edited media/rumors; apply Stop–Look–Ask | Flags visual cues as *clues, not proof*; checks source verification & trusted-adult steps | G4-U4-M1, M2 (2) |
| 14 | `ecosystem` | Place/animate food-chain actors on labeled X/Y coordinate grid | Explicit coordinate convention, bounded event trace, teacher-reviewed energy-flow arrow check | G5-U1-M1 (1) |
| 15 | `irrigation` | Adjust moisture, `<30` threshold, rain/evaporation; run explicit steps | Moisture clamped `[0, 100]`; `moisture < 30` triggers ON at 29 and OFF at 30; tracks water budget vs plant health | G5-U1-M2, M3 (2) |
| 16 | `data-clean` | Flag missing, impossible (`500°C`), duplicate, and plausible extreme rows | Preserves immutable original rows; requires justification per action; distinguishes invalid entries from legitimate extremes | G5-U2-M2 (1) |
| 17 | `fairness` | Train skewed vs balanced sets on locked benchmark + fresh holdout | Computes per-subgroup `N`, accuracy, error rates; enforces separate final holdout; frames >85% as challenge, not guarantee | G5-U4-M1, M3 (2) |
| 18 | `pixels-edges` | Edit grayscale/binary pixel matrix; apply 3×3 Sobel/edge filter | Documented kernel + padding, deterministic numeric edge magnitudes & threshold map + accessible table/binary mode | G6-U1-M1 (1) |
| 19 | `neural` | Tune feature weights & threshold across Input → Hidden → Output | Explicit numeric weighted sums, activation function, output propagation; text + numeric view alongside diagram | G6-U1-M2 (1) |
| 20 | `text-predict` | Inspect corpus transition counts, adjust corpus, seeded word sampling | Exact conditional probabilities summing to 100%, unknown-context fallback, explicit "tiny model, not an LLM" banner | G6-U2-M1 (1) |
| 21 | `fact-check` | Audit claims against local reviewed source cards (`supported`/`contradicted`/`insufficient`) | Fixture-based evidence matching with mandatory citation + rationale; accepts "insufficient evidence" accurately | G6-U2-M2 (1) |
| 22 | `prompt-ethics` | Refine vague prompts; classify brainstorming vs plagiarism & attribution | Structured criteria checks on specificity/context/constraints + rubric-guided ethical reasoning | G6-U2-M3 (1) |
| 23 | `ethics` | Trace fictional app permissions; map automation trade-offs & human stops | Minimal-permission evaluator + multi-criteria human-in-the-loop checkpoints (human review for contested debate) | G5-U4-M2, G6-U3-M1, M2 (3) |
| 24 | `project` | Guided in-app builders for unit projects, ethics charter, and 5-phase Capstone | Template-driven typed forms (tree/IPO/poster/audit/charter/capstone); validates counts (e.g. ≥50 rows, ≥3 risks); never auto-grades open human-review criteria | G3-U2-M4, G3-U3-M4, G3-U4-M4, G4-U4-M4, G5-U4-M4, G6-U3-M3, G6-U4-M1..M5 (11) |
| **Total** | **24 engines** | **All 24 schema enum engines covered** | **59/59 missions mapped** | **59** |

### 3.3 `MissionShell` & `WorksheetCanvas` Architecture
- **Mission Step Rail:** `Connect` → `Offline` (classroom facilitation guide + optional in-app recording of offline observations) → `Play` (guided worked example) → `Challenge` (novel transfer scenario) → `Reflect` (structured reasoning/checklist) → `Artifact` (in-app artifact composer & printable view).
- **15 Typed Worksheet Task Discriminators (`WorksheetTask` union):** `choice`, `multiChoice`, `reorder`, `match`, `number`, `shortText`, `grid`, `tree`, `table`, `chart`, `drawing`, `reflection`, `checklist`, `engineState`, `artifact`.
- **Two Modes (always available):** `Guided` (step-by-step hints & worked examples) and `Independent` (hints on request, zero timers).
- **Review & Draft Lifecycle:** Debounced local draft autosave (flushed on Check/Pause), per-task state (`draft` / `checked` / `needs-revision` / `review-pending`), editable "Review my work" summary, and A4 print generated from the exact same typed state.
- **Assessment Integrity:** Objective checks earn stars 1–2 (`concept demonstrated`, `independent challenge solved`); star 3 (`reflection/artifact reviewed`) clearly distinguishes `self-checked / artifact-pending` from local `teacher-reviewed`. Assisted completions are logged accurately, and independent retries on equivalent variants can earn independent mastery.

---

## 4. Screen-Time Accounting & Unplugged Preservation

Online time is presented as a **suggested classroom lesson budget**, never an enforced timer, lockout, or surveillance metric. In-app recording sheets for offline tasks capture de-identified observations/evidence *after* hands-on classroom work without converting unplugged hours into screen time.

| Grade | World | Annual Hours | Term 1 / Term 2 | Unplugged : Plugged | Plugged Total | Unplugged Total | Missions | Unit Breakdown (Hours / Plugged min / Unplugged min) |
|---:|---|---:|---:|---:|---:|---:|---:|---|
| 3 | Nature & Logic Explorers | 50h | 25h / 25h | 80% / 20% | 10h (600m) | 40h (2400m) | 16 | 3.1: 12h (144/576m); 3.2: 13h (156/624m); 3.3: 13h (156/624m); 3.4: 12h (144/576m) |
| 4 | Code & Pattern Builders | 50h | 25h / 25h | 80% / 20% | 10h (600m) | 40h (2400m) | 16 | 4.1: 13h (156/624m); 4.2: 12h (144/576m); 4.3: 13h (156/624m); 4.4: 12h (144/576m) |
| 5 | Data & AI Investigators | 75h | 38h / 37h | 50% / 50% | 37.5h (2250m) | 37.5h (2250m) | 13 | 5.1: 19h (570/570m); 5.2: 19h (570/570m); 5.3: 19h (570/570m); 5.4: 18h (540/540m) |
| 6 | Responsible AI Innovators | 75h | 38h / 37h | 50% / 50% | 37.5h (2250m) | 37.5h (2250m) | 14 | 6.1: 18h (540/540m); 6.2: 20h (600/600m); 6.3: 15h (450/450m); 6.4: 22h (660/660m) |
| **All** | **4 Grade Worlds** | **250h** | **126h / 124h** | **Band 1: 80/20 · Band 2: 50/50** | **95h** | **155h** | **59** | **16 Units · 128 Grade-Weeks (32/grade)** |

- **Pacing guidance surfaced in Teacher Cards:** Grades 3–4 suggest 10–20 minute digital bursts paired with paper/movement before and after; Grades 5–6 span multiple short lab sessions.

---

## 5. Visual System, Companion Character Sheets & Age-Specific Scaffolding

### 5.1 Visual System ("Field Notebook Meets Miniature Learning Museum")
- **Originality:** Warm paper canvas (`#F7F5EE`), crisp cards (`#FFFFFF`), deep ink (`#17253A`), bold readable shapes, Indian school/garden/neighbourhood scenes. Zero imitation of Scratch, Duolingo, or commercial arcade UIs; zero baked-in text inside illustrations.
- **Grade World Palettes (all foreground/background pairs verified ≥4.5:1 normal text, ≥3:1 UI/large text):**
  - **Grade 3 (Nature & Logic Explorers):** Forest `#176B4D` / Pale `#E5F4E9` · Leaf & garden-grid motif
  - **Grade 4 (Code & Pattern Builders):** Cobalt `#174EA6` / Pale `#E7F0FF` · Pixel & loop motif
  - **Grade 5 (Data & AI Investigators):** Plum `#66418A` / Pale `#F0E8F8` · Chart & sensor motif
  - **Grade 6 (Responsible AI Innovators):** Deep Teal `#006A70` / Pale `#E1F4F3` · Network & ethical compass motif
- **Semantic Feedback & Focus:** Correct `#11623B` + check icon + explanation; Needs Revision `#9A3412` + compass/info icon + actionable hint (never color-only); Focus ring `#1D4ED8` 3px outline with 3px offset.
- **Typography & Sizing:** Self-hosted local `.woff2` (`Atkinson Hyperlegible` for high legibility / `Nunito Sans` for warm headings, with accessible system fallback). Body: G3 `20px`, G4 `18px`, G5–6 `16–18px`, line-height `≥1.5`, max prose measure `68ch`, min label `14px`. Interactive controls `≥44×44px` (`48×48px` preferred for children). Responsive `320px–1440px+`.

### 5.2 Four Original Companion Character Sheets (Local SVG/Sprite Assets)
Learners may select any companion independently of grade; all dialogue is short, authored, non-chatbot, non-sentient, and guilt-free (never "I missed you" or streak warnings). Each sheet provides clean rounded silhouettes legible down to `48px`, front/side/action poses, 4 expressions (`curious`, `thinking`, `encouraging`, `celebration`), gentle 1–2 frame CSS motion, and static fallback for `prefers-reduced-motion`:

| Companion | Visual Silhouette & Palette | Pedagogical Voice |
|---|---|---|
| **Tara** (Curious Myna) | Golden beak, indigo wing accents, small woven explorer satchel | Prompts predictions before trying; celebrates observing clues |
| **Binni** (Inventive Elephant) | Soft lavender-blue, green field notebook, expressive trunk | Breaks big challenges into ordered steps and structured tables |
| **Kiko** (Clever Turtle) | Mint geometric shell, warm coral scarf | Normalizes debugging; encourages calm retries and testing edge cases |
| **Nila** (Observant Firefly) | Dark teal body, soft golden lantern glow, tiny magnifying lens | Checks evidence, flags bias/assumptions, prompts human-in-the-loop ethics |

### 5.3 Age-Specific Scaffolding
- **Band 1 — Grade 3 (Ages 8–9):** Picture-first cards, 3–6 items per task, zero required typing (selectable cards/chips/icons + optional short text or teacher-observed check), large `20px` body text, big `48px+` touch targets, single-step feedback.
- **Band 1 — Grade 4 (Ages 9–10):** Visual and numeric representations side by side (binary bits + decimal, loops + expanded trace), explicit counterexamples (penguin/bat), short readable prompts (`18px`), structured checklists.
- **Band 2 — Grade 5 (Ages 10–11):** "Scientist Workbench" aesthetic (no babyish copy), editable data tables synced to charts, experimental controls (moisture/rain/evaporation, train/test splits), reproducible metrics (`N`, confusion matrix, per-class error).
- **Band 2 — Grade 6 (Ages 11–12):** Technical transparency (kernel math, weighted sums, conditional probabilities), multi-criteria ethics trade-offs, source-citation tables, and a 5-stage Community Capstone dashboard.

---

## 6. External Platform Pedagogical Equivalents

Source curriculum tool names are preserved in Teacher Cards as optional offline/classroom alternatives, while CT Quest delivers 100% self-contained browser-native equivalents with zero external embeds, logins, or brand imitation:

| Source Curriculum Tool | Pedagogical Capability Needed | Browser-Native CT Quest Equivalent |
|---|---|---|
| **ScratchJr** (G3.3) | Tap/bump events triggering visual character actions | `blocks` engine (G3 event-action palette + stage trace, zero JS eval) |
| **Scratch / Code.org** (G4.1, G5.1) | Repeat loops, If-Then-Else conditionals, coordinates, variables & threshold simulations | `blocks` (loops/conditionals), `traffic` (FSM), `ecosystem` (X/Y coordinate food chain), `irrigation` (variable/threshold simulator) |
| **Google Teachable Machine** (G5.3, G5.4, G6.4) | Curating labeled classes, training classifier, holdout accuracy, confidence/vote scores, lighting/angle stress tests, debiasing | Pure TS local `classifier` & `fairness` engines (kNN on real computed features from bundled non-personal object images & optional synthetic waveforms; zero webcam/cloud required) |
| **Machine Learning for Kids** (G6.1, G6.4) | Connecting a small trained text/label model to an interactive app/game & testing edge cases | Local `classifier` bag-of-words kNN / Naive Bayes toy sentiment & game-command engine with negation/sarcasm failure tests |

---

## 7. Local ML & AI Systems Strategy (100% Client-Side)

1. **Grade 4 (`rule-vs-example`, G4 `classifier`):** Deterministic attribute-based rule checker vs. sample-based nearest-feature matcher; image clarity/blur demo explicitly labeled as a controlled educational simulation (or real pixel-feature degradation on bundled local cards).
2. **Grade 5 Primary Classifier (`src/features/ml/knn.ts`):**
   - Real supervised **k-Nearest Neighbors (kNN)** in pure TypeScript (Euclidean distance, odd `k` default `3` clamped to available training `N`, deterministic tie-break by class count then sorted label).
   - **Transparent Feature Extraction (`src/features/ml/features.ts`):** Computes normalized `[0, 1]` numeric features directly in-browser from local bundled non-personal object images via offscreen Canvas (`luminance`, `edgeDensity`, `saturation`, `aspectRatio`)—and optional bundled synthetic audio waveforms (`rmsEnergy`, `zeroCrossingRate`)—showing learners the exact numbers rather than "magic vision". Offloadable to a Web Worker if batch extraction exceeds frame budget.
   - **Controlled Fixture vs. Authentic Classroom Assets:** `content/sample-classifier.json` serves as the deterministic unit/regression fixture (6 train / 4 test → exact 2/4 = 50% accuracy illustrating feature ambiguity). For authentic G5-U3-M2/M3 and G5-U4-M1/M3 missions, we will author and bundle original teacher-reviewed non-personal local image sets (paper vs. plastic waste; fruit varieties across varied backgrounds/lighting/angles).
   - **Evaluation Hygiene:** Strict disjoint train/test ID enforcement; predictor never sees test labels; UI displays `N`, `correct/N`, per-class accuracy with denominators, confusion matrix, example failures, and **vote fraction** (labeled as a simple model score, *not* calibrated probability). Debiasing tests compare skewed vs. balanced training on a locked benchmark and verify on a fresh holdout, explicitly noting `>85%` is a classroom challenge goal, not a generalization guarantee.
3. **Grade 6 AI Mechanics (`src/features/ml/vision.ts`, `neural.ts`, `text.ts`):**
   - **Pixels & Edges:** 3×3 Sobel/edge convolution with documented zero-padding on grayscale/binary matrices, showing numeric kernel products, magnitude grid, and threshold mask.
   - **Toy Neural Network:** Explicit Input → Hidden → Output weighted sums (`Σ w_i x_i + b`), step/sigmoid activation, and live numeric/text trace; explicitly notes real networks learn weights and do not "see" like humans.
   - **Toy Text Classifier:** Local Bag-of-Words Naive Bayes / kNN trained on small fictional classroom datasets; includes negation/sarcasm failure cases and `uncertain/neutral` output.
   - **Next-Word Probability (`text-predict`):** Exact bigram/trigram counts over a tiny curated corpus yielding conditional frequencies summing to 100%, seeded sampling, unknown-context fallback, and explicit banner: *"Tiny word-prediction model, not a full LLM."*

---

## 8. Privacy, Storage, Offline Caching & Accessibility Strategy

### 8.1 Privacy & Local Storage
- **Zero PII Collection:** No student names, emails, roll numbers, addresses, photos of people, voiceprints, or webcam/mic permissions by default. Optional local alias (e.g. `"Explorer 1"`) or **Guest Mode** (in-memory only, zero persistence).
- **Storage Architecture:** `localStorage` for compact `ProgressEnvelope` + settings + active worksheet drafts (`schemaVersion` versioned with migrations); optional `IndexedDB` only if local portfolio/capstone tables approach `localStorage` limits.
- **Resilience & Safety:**
  - Storage denied / quota exceeded → automatic non-crashing Guest Mode banner (`"Guest session: progress won't be saved to this browser; you can still export your work"`).
  - Corrupt storage → schema validation failure offers safe recovery/reset without crashing.
  - Multi-tab edits → `storage` event listener detects concurrent writes and warns user before overwriting.
  - Import/Export → JSON bundle validated against `schemas/progress-bundle.schema.json` (max `2 MB`, strict IDs, zero HTML/code, preview + Merge/Replace choice preserving highest verified mastery without double-counting); CSV import capped at `≤500 rows`, CSV export escapes leading `=`, `+`, `-`, `@` on text cells while keeping legitimate negative numbers intact.

### 8.2 Static Hosting vs. Optional Offline Caching
These are two distinct capabilities and must never be conflated:
1. **Static Hosting with External Internet Blocked (P0 — Mandatory):** Served from any same-origin HTTP(S) static host (or school LAN static server / `localhost`). First load requires reaching that same-origin host (opening `index.html` directly via `file://` is not promised). Zero third-party internet connectivity is ever needed.
2. **Installable Offline Mode / PWA Service Worker (P2 — Opt-in in Phase 7 if approved):** Only available on HTTPS or `localhost`. Activated only when the user clicks **"Prepare offline"**, which precaches the app shell, all curriculum JSON/chunks, local fonts, and required assets into a scoped versioned cache, verifies cache completeness, and shows *"Ready offline"* **only after verification succeeds**. Handles cache eviction gracefully, prompts before mid-mission updates, and targets `≤40 MB` total offline package (or opt-in per-grade bundles if needed).

### 8.3 Accessibility (WCAG 2.2 AA Target)
- Keyboard-first across all 24 engines and 15 worksheet types: pointer drag is strictly an enhancement over tap-to-select + move-up/down + keyboard arrow controls.
- Polite `aria-live` regions announce engine step traces, evaluation feedback, and save states; canvas/SVG/chart/3D visuals always expose synced semantic tables or form controls.
- `44×44px` minimum (`48×48px` preferred) targets, `200%` browser zoom without clipping/horizontal document scroll, `320px–1440px+` responsive layouts, `prefers-reduced-motion` + in-app toggle, high-contrast mode, Teacher Projection mode, and `axe-core` automated checks + manual keyboard/screen-reader review notes.

---

## 9. Complete 59-Mission / 16-Unit Traceability Matrix

Every mission maps directly to canonical IDs in `content/curriculum-map.json`, a registered engine, an interactive in-app worksheet, an offline classroom task, an artifact/evidence item, teacher-review status, and build phase.

### Grade 3 — Nature & Logic Explorers (50h · 10h plugged / 40h unplugged · 16 Missions)

| Unit (Hours / Weeks / Artifact) | Mission ID | Weeks | Min (P/U) | Engine | Digital Interaction & Interactive In-App Worksheet Tasks | Offline Classroom Task | Evidence / Artifact | T-Rev* | Phase |
|---|---|---:|---:|---|---|---|---|---:|---:|
| **3.1** Decomposition & Everyday Algorithms (12h · W1–8 · *Illustrated 6-step nature flowchart*) | `G3-U1-M1` | 1–2 | 36/144 | `sequence` | Order lemon-water prerequisites + transfer to seed planting (`choice`, `reorder`, `reflection`, `artifact`) | Arrange recipe picture cards & explain dependencies | Illustrated ordered steps & explanation | No† | **2** |
| | `G3-U1-M2` | 3–4 | 36/144 | `sequence` | Butterfly life-cycle stages + plant-care decomposition (`reorder`, `match`, `reflection`, `artifact`) | Make life-cycle stage cards & discuss cycle | Labeled stage sequence | No | **2** |
| | `G3-U1-M3` | 5–6 | 36/144 | `grid` | Navigate classroom garden grid `(0,0)→(2,1)` avoiding `(1,0)` (`grid`, `engineState`, `reflection`) | Safe eyes-open partner-robot floor grid | Arrow sequence & path trace | No | **2** |
| | `G3-U1-M4` | 7–8 | 36/144 | `sequence` | Debug scrambled science/recipe steps + build 6-step flowchart (`reorder`, `choice`, `artifact`) | Exchange scrambled cards for peer debugging | 6-step nature flowchart (zero bugs) | No | **2** |
| **3.2** Sorting, Attributes & Decision Trees (13h · W9–16 · *Smart classroom waste sorter*) | `G3-U2-M1` | 9–10 | 39/156 | `sort-pattern` | Sort leaves/seeds/items by feature; switch sorting rule (`match`, `table`, `engineState`, `reflection`) | Collect & sort safe natural/classroom items | Attribute table & categories | No | **3** |
| | `G3-U2-M2` | 11–12 | 39/156 | `sort-pattern` | Extend textile, rangoli & number patterns; state rule (`choice`, `reorder`, `engineState`, `reflection`) | Build repeating paper-tile or floor pattern | Pattern rule & next elements | No | **3** |
| | `G3-U2-M3` | 13–14 | 39/156 | `tree` | Build Yes/No decision tree for animals/waste; test unseen cards (`tree`, `engineState`, `reflection`) | Draw paper tree & test with peer cards | Decision tree & test outcomes | No | **3** |
| | `G3-U2-M4` | 15–16 | 39/156 | `project` | Design wet/dry waste sorter with embedded `tree` + edge cases (`tree`, `checklist`, `artifact`) | Build paper sorting station with clean cards | Tested decision tree & review checklist | Yes | **3** |
| **3.3** Smart vs. Regular Machines (13h · W17–24 · *Smart school bag or plant pot design*) | `G3-U3-M1` | 17–18 | 39/156 | `ipo` | Compare broom, ceiling fan, sensor door via IPO cards (`match`, `choice`, `engineState`, `reflection`) | Observe classroom tools & human action | Comparison cards | No | **3** |
| | `G3-U3-M2` | 19–20 | 39/156 | `ipo` | Match camera/mic/touch sensor to human sense analogies (`match`, `engineState`, `artifact`) | Inspect safe devices without recording anyone | Sensor-input-output diagram | No | **3** |
| | `G3-U3-M3` | 21–22 | 39/156 | `blocks` | Build tap/bump event blocks triggering actions + trace (`engineState`, `choice`, `reflection`) | Arrange paper code cards (or optional ScratchJr) | Event block program & trace | No | **3** |
| | `G3-U3-M4` | 23–24 | 39/156 | `project` | Assemble virtual smart bag/pot from sensor & output cards (`match`, `checklist`, `artifact`) | Sketch smart school bag or plant pot on paper | Labeled device design & test cases | Yes | **3** |
| **3.4** Digital Safety & Machine Boundaries (12h · W25–32 · *Tech & Nature Fair*) | `G3-U4-M1` | 25–26 | 36/144 | `privacy` | Sort fictional private vs public details; pick trusted adult (`multiChoice`, `engineState`, `reflection`) | Roleplay with imaginary examples only | Safe-sharing decisions & reasons | Yes | **3** |
| | `G3-U4-M2` | 27–28 | 36/144 | `privacy` | Compare pet dog, classmate, smart speaker; non-sentience checks (`choice`, `checklist`, `reflection`) | Roleplay machines following instructions | Comparison & reason checklist | Yes | **3** |
| | `G3-U4-M3` | 29–30 | 36/144 | `privacy` | Build balanced fictional daily routine clock with offline rest (`engineState`, `reflection`, `artifact`) | Discuss balanced daily routine with family/teacher | Routine clock & reflection | Yes | **3** |
| | `G3-U4-M4` | 31–32 | 36/144 | `project` | Compile decision tree & smart device into showcase board (`checklist`, `reflection`, `artifact`) | Present projects at Tech & Nature Fair | Showcase poster & peer/teacher checklist | Yes | **3** |

### Grade 4 — Code & Pattern Builders (50h · 10h plugged / 40h unplugged · 16 Missions)

| Unit (Hours / Weeks / Artifact) | Mission ID | Weeks | Min (P/U) | Engine | Digital Interaction & Interactive In-App Worksheet Tasks | Offline Classroom Task | Evidence / Artifact | T-Rev* | Phase |
|---|---|---:|---:|---|---|---|---|---:|---:|
| **4.1** Loops & Conditionals (13h · W1–8 · *Automated traffic & pedestrian crossing*) | `G4-U1-M1` | 1–2 | 39/156 | `blocks` | Compress 12 repeated clap/dance steps into Repeat 4 loop; compare traces (`engineState`, `choice`, `reflection`) | Clap/dance repeated sequences | Equivalent loop & expanded steps | No | **3** |
| | `G4-U1-M2` | 3–4 | 39/156 | `blocks` | Build rain/umbrella vs dry/cap If-Then-Else; test both paths (`engineState`, `tree`, `reflection`) | Roleplay weather decision rules | Conditional tree & two test cases | No | **3** |
| | `G4-U1-M3` | 5–6 | 39/156 | `blocks` | Build conditional event game + test alternative states (`engineState`, `choice`, `artifact`) | Paper logic cards (or optional Scratch/Code.org) | Block program & run outcome | No | **3** |
| | `G4-U1-M4` | 7–8 | 39/156 | `traffic` | Configure safe traffic/pedestrian FSM; block green+walk conflict (`engineState`, `checklist`, `artifact`) | Model crossing with colored cards | Simulation & safety checklist | No | **3** |
| **4.2** How Computers Represent Information (12h · W9–16 · *Pixel postcard exchange*) | `G4-U2-M1` | 9–10 | 36/144 | `binary` | Toggle 5 bits (`16/8/4/2/1`) for `1–31` (+ `0`); decode `10101→21` (`engineState`, `number`, `table`) | Use 5 binary dot cards | Bit table & decoding answers | No | **3** |
| | `G4-U2-M2` | 11–12 | 36/144 | `binary` | Draw & encode 8×8 landmark pixel art into 8 bit-rows (`drawing`, `engineState`, `artifact`) | Draw 8×8 grid picture on paper | 8 rows of 8 bits & picture | No | **3** |
| | `G4-U2-M3` | 13–14 | 36/144 | `chart` | Enter aggregate non-identifying tallies; build bar chart & trend (`table`, `chart`, `reflection`) | Aggregate class transport/fruit tallies | Table, labeled chart & finding | Yes | **3** |
| | `G4-U2-M4` | 15–16 | 36/144 | `binary` | Encode hidden picture & decode partner's entered 8×8 bit string (`drawing`, `engineState`, `artifact`) | Exchange anonymous binary postcards | Decoded postcard & original code | No | **3** |
| **4.3** Rules vs Examples (13h · W17–24 · *Diverse training dataset*) | `G4-U3-M1` | 17–18 | 39/156 | `rule-vs-example` | Test rigid "can fly" bird rule on penguin & bat; revise rule (`engineState`, `choice`, `reflection`) | Sort animal cards using rigid rules | Counterexamples & revised rule | No | **3** |
| | `G4-U3-M2` | 19–20 | 39/156 | `rule-vs-example` | Pick training cards & evaluate sample learner on new animals (`engineState`, `table`, `reflection`) | Play Guess the Animal classifier cards | Examples, predictions & failures | No | **3** |
| | `G4-U3-M3` | 21–22 | 39/156 | `classifier` | Compare clear vs blurred/noisy supplied images (labeled demo); explain uncertainty (`engineState`, `choice`, `reflection`) | Compare printed clear vs obscured object cards | Prediction comparison & uncertainty note | No | **3** |
| | `G4-U3-M4` | 23–24 | 39/156 | `classifier` | Curate 15 diverse supplied/drawn class examples; audit variety (`engineState`, `checklist`, `artifact`) | Draw 15 diverse category examples for peer | Dataset inventory & reason for variety | No | **3** |
| **4.4** Spotting Fakes & Verification (12h · W25–32 · *Digital Detective poster*) | `G4-U4-M1` | 25–26 | 36/144 | `media-check` | Inspect fictional odd images; separate visual clues from proof (`engineState`, `multiChoice`, `reflection`) | Discuss silly sample images & evidence limits | Clue-versus-proof worksheet | No | **3** |
| | `G4-U4-M2` | 27–28 | 36/144 | `media-check` | Apply Stop–Look–Ask to fictional claim; pick source & adult (`engineState`, `checklist`, `reflection`) | Roleplay verifying a rumour with trusted adult | Verification checklist | No | **3** |
| | `G4-U4-M3` | 29–30 | 36/144 | `privacy` | Respond kindly to fictional messages & trace copy persistence (`choice`, `engineState`, `reflection`) | Discuss empathy & persistence of online copies | Kindness & footprint decision map | Yes | **3** |
| | `G4-U4-M4` | 31–32 | 36/144 | `project` | Compose Digital Detective poster from verification & kindness rules (`checklist`, `reflection`, `artifact`) | Present poster to peers at exhibition | Digital Detective poster | Yes | **3** |

### Grade 5 — Data & AI Investigators (75h · 37.5h plugged / 37.5h unplugged · 13 Missions)

| Unit (Hours / Weeks / Artifact) | Mission ID | Weeks | Min (P/U) | Engine | Digital Interaction & Interactive In-App Worksheet Tasks | Offline Classroom Task | Evidence / Artifact | T-Rev* | Phase |
|---|---|---:|---:|---|---|---|---|---:|---:|
| **5.1** Advanced Block Coding & System Simulations (19h · W1–8 · *Water/climate simulation*) | `G5-U1-M1` | 1–3 | 214/214 | `ecosystem` | Animate food chain on labeled X/Y grid; verify energy-flow arrows (`engineState`, `grid`, `artifact`) | Draw local food chain & coordinate grid | Coordinate trace & diagram | No | **4** |
| | `G5-U1-M2` | 4–6 | 214/214 | `irrigation` | Test moisture `29` vs `30` with `<30` threshold & step trace (`engineState`, `table`, `number`, `reflection`) | Model water balance with tokens | Moisture/water-use table & code rule | No | **4** |
| | `G5-U1-M3` | 7–8 | 142/142 | `irrigation` | Compare two irrigation configs under fixed rain/evap; graph water use (`engineState`, `chart`, `artifact`) | Design school water conservation plan | Simulation report & measurable results | No | **4** |
| **5.2** Data Collection, Cleaning & Anomaly Detection (19h · W9–16 · *Data storytelling report*) | `G5-U2-M1` | 9–11 | 214/214 | `chart` | Define audit schema & record aggregate non-identifying fan/waste logs (`table`, `checklist`, `artifact`) | Log school resource measurements over 2 weeks | Audit schema & observation table | Yes | **4** |
| | `G5-U2-M2` | 12–14 | 214/214 | `data-clean` | Clean `sample-data.csv` (missing, duplicate, `500°C`, valid extreme) (`engineState`, `table`, `reflection`) | Review paper audit sheets for errors | Before/after table & decision log | Yes | **4** |
| | `G5-U2-M3` | 15–16 | 142/142 | `chart` | Plot cleaned audit charts + write 3 quantitative recommendations (`chart`, `shortText`, `artifact`) | Present findings to peers/school staff | Chart & data storytelling report | Yes | **4** |
| **5.3** Training & Testing an AI Classifier (19h · W17–24 · *Train-test stress test report*) | `G5-U3-M1` | 17–18 | 142/142 | `classifier` | Step through Dataset→Train→Model→Predict using `sample-classifier.json` kNN (`engineState`, `choice`, `table`) | Act out sample/model/test classroom roles | Data pipeline & split inventory | No | **4** |
| | `G5-U3-M2` | 19–21 | 214/214 | `classifier` | Fit real local kNN on bundled non-personal paper/plastic images or waveforms; test locked holdout (`engineState`, `table`, `artifact`) | Collect approved non-personal objects (or optional Teachable Machine) | Model config, predictions & independent test | No | **4** |
| | `G5-U3-M3` | 22–24 | 214/214 | `classifier` | Stress-test model on dim/changed backgrounds; log confusion matrix & failures (`engineState`, `table`, `reflection`, `artifact`) | Test physical object variations (no filming people) | Accuracy table & failure analysis | No | **4** |
| **5.4** Data Bias & Fairness Lab (18h · W25–32 · *AI Model Audit Fair*) | `G5-U4-M1` | 25–26 | 135/135 | `fairness` | Train skewed fruit classifier; measure subgroup error on underrepresented color/angle (`engineState`, `table`, `reflection`) | Sort deliberately imbalanced sample cards | Dataset counts & errors by condition | Yes | **4** |
| | `G5-U4-M2` | 27–28 | 135/135 | `ethics` | Analyze fictional regional-accent/pediatric voice-assistant gaps; propose inclusive data plan (`choice`, `checklist`, `reflection`) | Discuss regional language inclusion (no voice recording) | Reasoning & safeguard worksheet | Yes | **4** |
| | `G5-U4-M3` | 29–30 | 135/135 | `fairness` | Balance training data; attempt `>85%` challenge on benchmark + fresh holdout (`engineState`, `table`, `reflection`) | Design balanced dataset collection plan | Before/after & per-group test table | Yes | **4** |
| | `G5-U4-M4` | 31–32 | 135/135 | `project` | Assemble baseline vs improved metrics, limitations & recommendations (`table`, `checklist`, `artifact`) | Demonstrate audit experiment at class fair | Model audit poster & teacher rubric | Yes | **4** |

### Grade 6 — Responsible AI Innovators (75h · 37.5h plugged / 37.5h unplugged · 14 Missions)

| Unit (Hours / Weeks / Artifact) | Mission ID | Weeks | Min (P/U) | Engine | Digital Interaction & Interactive In-App Worksheet Tasks | Offline Classroom Task | Evidence / Artifact | T-Rev* | Phase |
|---|---|---:|---:|---|---|---|---|---:|---:|
| **6.1** Inside Neural Networks & Computer Vision (18h · W1–8 · *Feature & model simulation*) | `G6-U1-M1` | 1–3 | 202/202 | `pixels-edges` | Edit pixel matrix, apply 3×3 Sobel/edge filter, inspect magnitudes & threshold (`engineState`, `grid`, `number`, `reflection`) | Identify digit patterns from partial pixel grids | Input/output matrices & explanation | No | **5** |
| | `G6-U1-M2` | 4–6 | 203/203 | `neural` | Adjust feature weights & threshold; calculate weighted votes & activation (`engineState`, `number`, `table`, `artifact`) | Act out Input/Hidden/Output nodes with tokens | Weight calculation & layer diagram | No | **5** |
| | `G6-U1-M3` | 7–8 | 135/135 | `classifier` | Train local BoW toy sentiment/game classifier; test negation/sarcasm failures (`engineState`, `table`, `reflection`) | Roleplay labels & predictions (or optional ML for Kids) | Interactive model test & counterexamples | No | **5** |
| **6.2** Generative AI, Hallucinations & Critical Literacy (20h · W9–16 · *AI verification & prompt report*) | `G6-U2-M1` | 9–11 | 225/225 | `text-predict` | Compute corpus next-word frequencies (e.g. 3:1 → 75%/25%), seeded sampling (`engineState`, `table`, `chart`, `reflection`) | Play dice/frequency next-word game | Frequency table & predictions | No | **5** |
| | `G6-U2-M2` | 12–14 | 225/225 | `fact-check` | Audit fictional/reviewed history & science claims against local source cards (`engineState`, `table`, `shortText`, `artifact`) | Cross-check statements against approved textbooks | Claim-evidence-citation table | Yes | **5** |
| | `G6-U2-M3` | 15–16 | 150/150 | `prompt-ethics` | Improve vague prompts; classify brainstorming vs plagiarism & attribution (`engineState`, `choice`, `shortText`, `reflection`) | Discuss academic honesty vs plagiarism | Revised prompt, attribution & rationale | Yes | **5** |
| **6.3** AI Ethics, Privacy & Society (15h · W17–22 · *Classroom AI ethics charter*) | `G6-U3-M1` | 17–18 | 150/150 | `ethics` | Trace fictional app data collection/sharing; select minimal permissions (`engineState`, `checklist`, `reflection`) | Map fictional data flows on paper | Data flow & minimal-data checklist | Yes | **5** |
| | `G6-U3-M2` | 19–20 | 150/150 | `ethics` | Evaluate essay-grading & diagnosis automation trade-offs; place human-review stops (`engineState`, `table`, `reflection`) | Structured classroom debate (no clinical advice) | Trade-off table & human-review rule | Yes | **5** |
| | `G6-U3-M3` | 21–22 | 150/150 | `project` | Draft editable 5-rule Classroom AI Ethics Charter with examples & reasons (`shortText`, `checklist`, `artifact`) | Discuss & ratify classroom norms | Classroom charter & review | Yes | **5** |
| **6.4** Interdisciplinary Community Capstone (22h · W23–32 · *Team pitch, live demo, ethics card*) | `G6-U4-M1` | 23–24 | 132/132 | `project` | Capstone Step 1: select local issue, anonymized stakeholder need, measurable criterion (`shortText`, `checklist`, `artifact`) | Teacher-guided staff/peer interviews (anonymized notes) | Problem statement & success criteria | Yes | **5** |
| | `G6-U4-M2` | 25–26 | 132/132 | `project` | Capstone Step 2: enter/import ≥50 non-identifying observations (separate synthetic practice tab) (`table`, `chart`, `checklist`) | Gather ≥50 real non-personal measurements/counts | Dataset summary & source/consent checklist | Yes | **5** |
| | `G6-U4-M3` | 27–29 | 198/198 | `project` | Capstone Step 3: configure inline `tree`, `irrigation`/sim, or local `classifier` prototype (`engineState`, `table`, `artifact`) | Build classroom prototype or approved tool demo | Working prototype / documented local demo | Yes | **5** |
| | `G6-U4-M4` | 30–31 | 132/132 | `project` | Capstone Step 4: log ≥3 failure/fairness tests + human-in-the-loop safeguards (`table`, `shortText`, `checklist`) | Peer test & discuss accessibility/limitations | Risk table & mitigations | Yes | **5** |
| | `G6-U4-M5` | 32–32 | 66/66 | `project` | Capstone Step 5: assemble 5-minute pitch board, live demo link, ethics card & rubric (`checklist`, `reflection`, `artifact`) | Present 5-min team pitch & live demo | Pitch board, ethics card & rubric | Yes | **5** |

*\*`T-Rev`: `teacherReviewRequired` from `content/curriculum-map.json`. †For `G3-U1-M1` (and other missions with open reflection/artifact items), see `docs/DECISIONS.md` D-03 on reconciling mission-level `teacherReviewRequired` vs. task-level `reviewRequired`.*

---

## 10. Proposed Dependency Plan (To Be Locked in Phase 1)

Minimal, stable, zero-duplication stack verified at Phase 1 install time and frozen in `package-lock.json`:
- **Runtime (bundled locally into `dist/`):**
  - `react`, `react-dom` (UI runtime)
  - `react-router-dom` (`HashRouter` for static-host routing)
  - `lucide-react` (clean SVG UI icons bundled at build time — zero external icon fonts)
  - *Phase 6 optional (lazy-loaded chunk only, if 3D approved):* `three`, `@react-three/fiber`, `@types/three`
- **Dev / Build / Test only (never shipped at runtime):**
  - `vite`, `@vitejs/plugin-react`, `typescript` (strict mode)
  - `eslint`, `@eslint/js`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y`
  - `ajv`, `ajv-formats` (build-time schema validation for curriculum + 59 mission configs)
  - `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`
  - `@playwright/test`, `@axe-core/playwright`
  - *Phase 7 optional (only if PWA offline approved):* `vite-plugin-pwa` (or minimal audited custom Service Worker)

---

## 11. Milestone Backlog, Required Commands & Estimated Timelines

> **Note:** Timelines below are rough engineering effort estimates for planning scope, **not delivery commitments**. No phase starts until the previous phase's gate is verified and approved.

### Required Verification Commands (once Phase 1 scaffold exists)
```bash
npm ci                                  # Clean deterministic install from lockfile
npm run typecheck                       # tsc --noEmit (strict TS)
npm run lint                            # ESLint + jsx-a11y
npm run test                            # Vitest pure evaluators, ML math, components, schema checks
npm run build                           # Static Vite production build -> dist/
npm run test:e2e                        # Playwright real browser (desktop/mobile, keyboard, axe, network-block)
python3 tools/validate_curriculum.py    # Canonical curriculum & synthetic fixture integrity
```
Plus production preview inspection: `npm run preview -- --host 127.0.0.1` verifying hash routes, subpath base path, console/network logs, storage denial, invalid imports, reduced motion, and WebGL failure.

### Phasewise Backlog

| Phase | Target Scope & Primary Files | Key Verification Gate | Rough Estimate* |
|---|---|---|---:|
| **Phase 0** *(done)* | `docs/PLAN.md`, `docs/DECISIONS.md` (no code/installs) | 59/59 traceability, zero prohibited runtime components, user approval | Complete |
| **Phase 1** *(done)* | `package.json`, `vite.config.ts`, `tsconfig.json`, `src/app/*`, `src/styles/*`, `src/assets/*` (4 grade covers + 4 companion starters + local fonts), `src/features/curriculum/*`, `schemas/mission-config.schema.json`, `docs/ASSET-MANIFEST.md`, `docs/CHANGELOG.md` | Playful accessible shell, all canonical grade/unit routes, zero external requests, desktop/mobile screenshots | Complete |
| **Phase 2** *(done)* | `src/features/missions/MissionShell.tsx`, `src/features/worksheets/*` (`WorksheetCanvas` + core task types), `src/features/engines/{sequence,grid}/*`, `src/data/missions/g3/u1/*` (`G3-U1-M1..M4`), `src/features/progress/*`, `src/features/teacher/*` (U3.1 cards) | End-to-end Unit 3.1 journey, keyboard/touch reorder & grid, draft/resume, guest/storage-denied, A4 print, network-blocked E2E | Complete |
| **Phase 3** *(done)* | Remaining Band-1 engines (`sort-pattern`, `tree`, `ipo`, `blocks`, `privacy`, `traffic`, `binary`, `chart`, `rule-vs-example`, G4 `classifier-demo`, `media-check`, `project`), 28 mission configs (`G3-U2..U4`, `G4-U1..U4`), 8 unit artifacts, seeded replay & companion dialogue | 32/32 G3–4 playable missions & worksheets, 80/20 budgets, traffic/binary/tree/media fixtures + real browser tests per engine | Complete |
| **Phase 4** *(done)* | G5 engines (`ecosystem`, `irrigation`, `data-clean`, real kNN `classifier`, `fairness`, `ethics`), `src/features/ml/*`, curated non-personal local object datasets, 13 G5 mission configs (`G5-U1..U4`) | 13/13 G5 missions, real browser kNN fit/predict, disjoint splits, `sample-data.csv` & `sample-classifier.json` fixtures, bias/debiasing verified | Complete |
| **Phase 5** *(done)* | G6 engines (`pixels-edges`, `neural`, BoW toy text `classifier`, `text-predict`, `fact-check`, `prompt-ethics`, `ethics`, 5-phase Capstone `project`), local corpora & reviewed source cards, 14 G6 mission configs (`G6-U1..U4`) | **59/59** missions & worksheets, **16/16** units & artifacts, kernel/weight/probability/citation/capstone (49 vs 50, 2 vs 3) fixtures verified | Complete |
| **Phase 6** *(done)* | Character-led Virtual Mentors (Tara/Binni/Kiko/Nila + 6 expressions), 8-stage self-paced cycle (`MissionShell`, `WatchAndLearnCard`), client-side adaptive remediation (`adaptiveEngine.ts`), 5-level `HintLadderBox` + browser-local speech, British English zero-filler editorial audit (`tools/editorial_audit.mjs`, `docs/SELF_LEARNING_AUDIT.md`), lazy-loaded `Selective3DView` + non-WebGL 2D fallback | Independent learning loop across all 59 missions, adaptive rules, editorial audit, reduced-motion & WebGL fallback verified | Complete |
| **Phase 7** *(done)* | Optional character-led `OnboardingModal`, prerequisite refresher links, `Continue Learning` & Assisted Revision continuity (`PortfolioPage`), full 59-mission `TeacherPage` facilitation & local progress summary, versioned JSON/CSV export-import with abuse blocking (`exportImport.ts`), opt-in same-origin PWA cache (`public/sw.js`, `offlineManifestPlugin`, `offlineManager.ts`), WCAG 2.2 AA / 320px / 200% zoom E2E + all 6 Phase 7 reports | 56/56 unit tests, 22/22 Playwright E2E (incl. real offline reload), 59/59 worksheet matrix, 6 deliverables generated | Complete |
| **Phase 8** *(done)* | Independent QA audit (8.1–8.10): 59-mission curriculum & editorial/pedagogical audit, 4-grade first-time learner journeys (incl. mistakes & recovery), character & engagement review, 59-mission functional test matrix, ML/simulation mathematical audit, 5-viewport responsive audit (`320px`, `390px`, `768px`, `1024px`, `1440px`), static-only/subpath/failure-mode audit, defect classification & fixes, `RELEASE_QA_REPORT.md`, `PEDAGOGICAL_AUDIT_REPORT.md`, `MISSION_TEST_MATRIX.md`, `KNOWN_LIMITATIONS.md`, `TEST-REPORT.md`, `CHANGELOG.md`, verified `dist/` | Zero Critical/Major defects, 59/59 browser-verified, 60/60 unit + 27/27 E2E green, subpath & offline & storage-denied verified | Complete |
| **Phase 9** *(done)* | Kid-friendly `@fontsource/fredoka` + tree-shaken Font Awesome SVG polish, release package archives (`release/*.tar.gz`), `FINAL_RELEASE_REPORT.md`, `DEPLOYMENT_GUIDE.md`, `CONTENT_AUTHORING_GUIDE.md`, `LEARNER_QUICKSTART.md`, `TEACHER_PARENT_QUICKSTART.md`, `RESEARCH_PILOT_PROTOCOL.md`, `RESEARCH_INSTRUMENTS.md`, `FUTURE_DEVELOPMENT_ROADMAP.md`, final verification & push to `https://github.com/sachinmait/twau` (no live publish without approval) | Full build + 60/60 unit + 27/27 E2E green with new fonts/icons, archives verified, 8 handover docs complete, pushed to GitHub | Complete (awaiting live publish approval) |

---

## 12. Key Risks & Mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| **Scope drift / 59 bespoke pages** | High | Enforce strict `Engine` + `WorksheetCanvas` registry from Phase 2; validate all 59 JSON configs via Ajv schema in CI |
| **Fake or brittle local ML in Grade 5** | High | Implement real pure-TS kNN + canvas feature extractor; test disjoint IDs & exact `sample-classifier.json` predictions in Vitest; bundle teacher-reviewed non-personal local object sets so no webcam is needed |
| **Offline vs. plugged screen-time conflation** | Medium | Display suggested minutes as planning budgets only; keep offline tasks clearly distinct in the `Offline` step with optional in-app evidence logging and A4 print cards |
| **Accessibility failures in drag/canvas/charts/3D** | High | Build keyboard/tap-to-slot and synced semantic HTML tables *first*; treat pointer drag and optional 3D as progressive enhancements only; run axe + manual keyboard E2E |
| **Shared school-lab privacy & storage loss** | Medium | Default to anonymous alias + one-click Guest Mode; graceful in-memory fallback on storage denial; strict JSON/CSV import validation (size, schema, formula escaping); zero PII fields |
| **Bundle bloat from assets, fonts, or optional 3D** | Medium | Lazy-load per-grade mission configs, ML datasets, and optional 3D chunks; optimize local SVG/WebP; track budgets (`≤300 KiB` gzip initial JS, `≤1 MB` first route, `≤1.5 MB` lazy 3D, `≤40 MB` offline cache) |
| **Unresolved stakeholder/content choices** | Medium | Track all provisional defaults and pending signoffs explicitly in `docs/DECISIONS.md` so prototyping proceeds without silent assumptions |
