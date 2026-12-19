# CT Quest: Master Design Guidelines for Antigravity

A complete static website development specification for Grades 3–6. Working branding and implementation choices are proposals; this is not a deployed website. Extract the companion ZIP for machine-readable curriculum, sample worksheets/data, AGENTS.md and prompts.


---

# 01 | Product, learning design and scope

## Product vision

CT Quest is the interactive companion to a four-year Computational Thinking and Artificial Intelligence programme. Students are explorers working on everyday challenges in an Indian home, classroom, school garden and neighbourhood. They reason before coding, act on virtual objects, see the consequences of their decisions and take evidence back to hands-on classrooms. No generic arcade game detached from learning outcomes. No AI chatbot required.

**Primary user:** learners aged 8–12. **Secondary user:** teachers/facilitators, who need preparation, printable activities, answer keys and reviewable artifacts. **Context:** school computer lab, shared tablets, home browser, teacher projection; intermittent connectivity; different reading fluencies.

### Curricular constraints

| Grade | World (proposed) | Units | Annual | Term 1/2 | Plugged / unplugged |
|---|---|---:|---:|---:|---:|
| 3 | Nature & Logic Explorers | 3.1–3.4 | 50h | 25/25h | 10h / 40h |
| 4 | Code & Pattern Builders | 4.1–4.4 | 50h | 25/25h | 10h / 40h |
| 5 | Data & AI Investigators | 5.1–5.4 | 75h | 38/37h | 37.5h / 37.5h |
| 6 | Responsible AI Innovators | 6.1–6.4 | 75h | 38/37h | 37.5h / 37.5h |

All grades contain 32 teaching weeks, W1–16 and W17–32. Grade 6 Unit 6.3 runs W17–22 and capstone W23–32. Actual average annual study time is 50/32 = 1.56h or 75/32 = 2.34h per week. Plugged time is the total of digital teaching, demonstration, interaction and any optional approved coding tool work, not extra time. Use the suggested per-mission allocation in JSON; teachers may split it across sessions while preserving grade totals. For Grades 3–4, aim for 10–20 minute online bursts per session, with paper or movement before and afterward. Grade 5–6 digital activities may span multiple short lab sessions. No hard timer or forced lockouts.

Each mission maps to an existing TWAU, Science, Social Studies, Mathematics, Language or Value Education topic, observable objective, interaction, unplugged task, evidence, and formative check. Source names of ScratchJr, Scratch, Code.org, Google Teachable Machine, Machine Learning for Kids are preserved as suggested teacher alternatives. The website must remain complete without them: provide browser-native equivalents for their pedagogical capabilities; do not embed, imitate proprietarily or require network/account access.

### Learning progression and tone
- Grade 3: physical objects, picture-first stories, one instruction at a time, up to 3–6 objects/steps initially. Read-aloud optional; never require typing. Everyday sequences, leaves, rain, school bags. Use neutral terms (smart machine responds to inputs, no feelings).
- Grade 4: rule cards, loops, binary grids, examples vs rules, careful verification. Use short problem statements and explicit counterexamples; visual and numeric representations side by side.
- Grade 5: variables, tables, charts, model training/testing, confidence, data fairness. Introduce experiment controls and reproducible observations. Emphasise data quality; accuracy alone does not establish fairness.
- Grade 6: layers/feature weights, next-token probabilities, critical AI literacy, data governance and capstone. Require evidence and trade-offs; human review matters, and high-stakes examples are conceptual classroom debates, not decision tools.
- Support English initially, translatable content keys and reversible locale preference; no untranslated mixed content. Add Hindi/other languages only with reviewed translations. Indian contexts must not stereotype class, caste, gender, accent or disability.

### Mission rhythm (repeatable, not rigid)
1. **Connect:** Present an age-appropriate scenario, prior subject topic, one question, and predicted result.
2. **Explore offline:** Use cards, paper, floor grids, classroom objects or respectful observation. Print-friendly steps/materials. No unsupervised risky physical tasks (e.g., blindfold navigation only teacher-supervised clear space or use a partner as a 'robot' with eyes open).
3. **Try:** Browser model/game with clear goal, guided example, immediate explanatory feedback and multiple attempts.
4. **Challenge:** A new scenario or changed condition; independent reasoning, hints available, no speed score.
5. **Reflect:** Explain what changed/why, compare with offline observations; rubric-based where necessary.
6. **Create:** Save or print a tangible artifact; the teacher validates the offline component. Show next lesson or return to unit map. Completion is not equivalent to proven mastery.

### Gamification that teaches
- Mission markers and visible term/unit progress; unlocks are narrative recognition, not content gates. All lessons remain reachable (including with teacher guidance).
- Award at most three evidence stars per mission: concept demonstrated, challenge solved/tested, reflection/artifact reviewed. Pending third star only on verified teacher review or clearly labeled self-check; do not conflate self-report with independent assessment.
- Unit badges for demonstrated skills (Sequence Solver, Rule Builder, Data Detective, Model Tester, Ethical Designer), not attendance. Retain best mastery evidence, allow retries; do not deduct points or add random rewards, leaderboards, streaks, ads, paid items or daily notifications.
- Hint ladder: recall relevant idea → highlight next choice → worked example and new equivalent check; log assisted versus independent success locally if enabled. Feedback explains consequences, e.g. "The seed needs water before germination. Move this card earlier." No shame colors or scolding.
- Celebrate quietly with small optional feedback animation; reduced motion and audio defaults off. Use pause/resume and optional teacher-controlled sequencing.

### Scope and milestone priority
P0 (release-blocking): grade/term map, mission engine, all 59 playable lesson blocks and interactive worksheets, teacher cards, capstone portfolio, actual local classifier training/testing, local progress and privacy, accessibility, original companion/world artwork, skill passport and replay. P1 (recommended after core): additional scenario variants, richer visualization, data-file import and export polish. P2 (optional): selected 3D, speech/recording only if approved, offline-install enhancements, extra language translations. A release marketed as full curriculum must not ship missing P0 requirements. A pilot can be explicitly labeled partial (3.1 only).

Non-goals: LMS replacement, centralized grading, teacher login, multi-user sync, live chat, generative AI API, online moderation, live multiplayer, device-based proctoring, biometric recognition, child behavior tracking, remote homework upload. No requirement to reproduce proprietary Scratch or other game UIs.

### Interactive worksheet system (required for every mission)
No learner worksheet is download-only. Implement a responsive WorksheetCanvas renderer with typed reusable question/task components: single/multiple select, reorder, match, numeric/short text, draw/pixel/grid, label diagram, fill editable table, classify, build a tree/flowchart, chart builder, local data comparison, check/reflection, artifact composition and rubric checklist. Every worksheet must be navigable in the app, editable until submitted, resumable locally, reviewable with detailed feedback and optional print/export. Scaffold age-appropriate fields, never solicit identifying data. For tasks whose evidence is an offline phenomenon (teacher-observed collaboration, physical sorting, local observation) users use the interface to record their de-identified observations/self-check; teacher separately reviews. Provide paper/print alternative for unplugged delivery while preserving all functionality online. The browser provides instructions and an interactive recording sheet, not a mandate to spend unplugged time on a screen. Incorporate worksheet completion into mission evidence; do not require a second redundant activity for completion. Each engine's worksheet can share the activity state, use a "Review my work" screen, and present editable evidence entries.


---

# 02 | Experience, UI and visual design

## Design direction
Original playful science-field-notebook meets miniature learning museum. Warm paper backgrounds, clear ink, rounded cards, confident colors, illustrated Indian school/nature scenes. Not a cartoon casino, business dashboard, generic neon space theme or exact replica of a commercial game. Each grade has a distinct world; reusable shell and controls stay consistent. Keep visual content purposeful, not decorative clutter. No decorative labels/badges that do not communicate state.

| Token | Value / usage |
|---|---|
| Neutral background / surface / text | #F7F5EE / #FFFFFF / #17253A |
| Grade 3 forest | #176B4D with pale #E5F4E9; leaf/grid motif |
| Grade 4 blue | #174EA6 with pale #E7F0FF; pixel/loop motif |
| Grade 5 plum | #66418A with pale #F0E8F8; graph/data motif |
| Grade 6 teal | #006A70 with pale #E1F4F3; network/ethical compass motif |
| Correct / needs revision | #11623B / #9A3412 paired with icon and message, not color only |
| Focus | #1D4ED8 outline 3px, offset 3px; test against all surfaces |
| Font | Local-licensed Atkinson Hyperlegible, Nunito Sans or accessible system fallback; no CDN |
| Type | G3 20px body, G4 18px, G5–6 16–18px, line-height ≥1.5. H1 30–40px desktop / 26–30px mobile. Min 14px supporting labels; never compress mission instructions. |
| Spacing | 4/8/12/16/24/32/48px scale; 16px mobile gutter, 24–32px desktop, max readable prose width 68ch |
| Radius | 12–16px cards, 8–12px controls; restrained shadow; avoid excessive gradients |
| Controls | At least 44×44 CSS px, preferably 48×48 for children; separate dangerous reset actions from primary play |

Measure actual contrast for chosen foreground/background pairs. Normal text ≥4.5:1; large text and nontext control indicators ≥3:1 where WCAG applies. Do not assume a palette is compliant in every combination.

## Information architecture
- Home: brand, concise instruction, four grade cards (grade, topic, unit count, Continue/Explore). Teacher guide/settings. No login wall. First visit optional local alias ("Explorer 1") or guest.
- Grade hub: term toggle, four unit cards with icons, week ranges, key idea, completion state. Progress status includes not started, in progress, digital challenge completed, artifact pending/reviewed. Make clear progress is local.
- Unit hub: chronological mission cards, objectives, total hours vs plugged time, teacher materials, capstone/project artifact. Search/filter by domain optional (not needed in Grade 3).
- Mission: title + subject/topic + week range; step rail Connect / Offline / Play / Challenge / Reflect / Artifact. Primary activity visible without burying it in prose. Persistent "Help", "Pause", back (confirm only if uncommitted work), contextual feedback. Desktop instructional sidebar + workbench; mobile stacked controls.
- Teacher corner: grade/unit filter, learning objective, materials, screen-time recommendation, facilitator steps, expected reasoning, answer key, common misconception, extension, print worksheet, rubric/review and accessible alternatives. Teacher view is a local UI preference, not authorization. Do not store sensitive grades or private teacher notes.
- Local portfolio: earned skills, mission statuses, selected artifacts/printable report, export/import, reset. Do not suggest cross-device sync. Share only via user-initiated file export; warn that exported files can be shared by anyone who possesses them.
- Settings/help: font size/zoom, reduced motion, audio toggle, contrast mode if useful, offline readiness, storage state and delete data. Include short "what we store" explanation; provide fallback on storage denial.

### Route contract (examples, all static-compatible)
`/#/` → grade selection; `/#/grade/3` → grade hub; `/#/grade/3/unit/3.1` → unit; `/#/mission/G3-U1-M1` → mission; `/#/teacher`; `/#/portfolio`; `/#/settings`. Invalid IDs show a friendly local not-found page with safe navigation. Back/forward and reload work. Stable IDs from JSON.

## Wireframes (structure, not art)

Desktop home:
```
CT Quest                         Teacher guide   Settings
Choose your grade
[ GRADE 3: Nature & Logic ]   [ GRADE 4: Code & Patterns ]
[ illustration; Explore   ]   [ illustration; Explore   ]
[ GRADE 5: Data & AI      ]   [ GRADE 6: Responsible AI  ]
Continue where you left off (only if progress exists)
```
Mission:
```
Back to Unit 3.1     Weeks 1–2 / Algorithms      Hint | Pause
Connect • Offline • PLAY • Challenge • Reflect • Artifact
+--------------------------+-------------------------------+
| Goal: put the steps in   | Activity workspace            |
| the correct order.       | [cards] [ordered slots]       |
| Offline materials        | Select card, then slot        |
| Try an example           | Undo / Reset / Check          |
+--------------------------+-------------------------------+
Feedback: "Think about which step must happen before..."
                         Save and continue (when ready)
```
Mobile: stack heading, mission navigation (wrap or step selector, not hidden offscreen), brief instruction, workbench, visible actions, feedback, optional guide. Avoid horizontal document scrolling, fixed-height boards with hidden controls, modal stacking. For plots or grids use scoped pan, zoom and alternate table/list controls.

## Interaction and accessibility
- Drag is an enhancement only: click/tap card and target slot, move-up/down buttons and keyboard reordering. Grid directions via buttons plus arrow-key option with clear focus; do not trap arrows on the page.
- Match by selection pairs; no reliance on precise motor skills. Canvas/SVG/3D interaction mirrors semantic form controls/table and announces outcomes via polite live region. Use text descriptions of charts; accessible table remains available.
- Animation respects prefers-reduced-motion and user's setting; no autoplay video/audio, flashes, unskippable celebration or camera navigation requirement. No time-based score.
- Feedback anchors beside action, announces state change, preserves inputs on mistakes. Accessible dialogs trap focus only while open and return focus; use keyboard-tested native controls where possible.
- Use 320–1440+ px breakpoints (test 320/360/390/768/1024/1440); single column small, two columns ≥768, adaptive 2/4 grade cards on wide displays, no assumptions of hover.
- Design for browser zoom 200%, text resizing, screen readers, switch and touch users. Teacher projection mode: fullscreen-like size with normal keyboard exit, high contrast, no unnecessary controls hidden by default.

## Illustrations, diagrams, assets
Use original illustrations or images with explicit licenses (asset manifest records source/license/attribution/alt). Friendly realistic stylized scenes, not celebrity faces, logos or personal student photographs. Generate at generation/build time only; save optimized WebP/AVIF/PNG plus responsive sizes. SVG for meaningful diagrams, arrows, binary grids and block icons (if content-specific); no SVG dumps imitating third-party UI. Decorative images get empty alt; learning illustrations have meaningful descriptions. All files local.
- Grade cover art: 4 shared motifs. Prompt: "Original editorial illustration, Indian school and neighbourhood setting, optimistic educational field notebook, warm ivory background, inclusive children represented without identifiable real faces, <grade theme>, clear main objects, minimal clutter, no words, logos or watermarks; 4:3 composition."
- Science art: "Accurate diagram of [monsoon water cycle/butterfly life cycle], correct causal order and visible stages; clean high-contrast isolated icons, no text; use teacher-reviewed labels in HTML." Avoid water cycle/weather simplifications implying one rigid natural order; define the scenario.
- Classification: use assets with clearly visible leaves, fruit, material objects/items; deliberately varied backgrounds/angles for dataset testing, plus metadata/labels reviewed by teacher.
- Media verification: create fictional obvious and subtle edited examples with "classroom example" metadata; no actual school notices or fabricated real-person audio/video; visual oddities are cues, not proof of authenticity.
- 3D asset brief: low-poly original pot/soil/water, labelled sensor arrows, simple local glTF or procedural shapes, low texture budget, orthographic camera/reset view, 2D SVG equivalent. No full 3D navigation world.

### Screenshot acceptance
Require screenshots from running app, not mock images: home desktop/mobile, each grade hub, G3 reorder/grid with keyboard, G4 binary/traffic, G5 charts/classifier, G6 network/token/capstone, teacher print preview and portfolio/settings. Review at actual sizes; correct clipping, focus, contrast, empty/loading/error states, long translated-copy placeholders, and reduced-motion fallback before sign-off.

## Character-led return experience (required)
Design the world for delight and meaningful repeat visits, not just content navigation. All characters below are original working concepts, subject to artwork review. A family of friendly Indian nature-inspired explorer companions has a distinctive silhouette, accessory and personality; choose any companion independent of grade.
| Companion | Personality and appearance | Learning role |
|---|---|---|
| Tara, the curious myna | Golden beak, indigo wing accents, small explorer satchel | Asks a prediction, encourages curiosity and collecting clues |
| Binni, the inventive elephant | Soft lavender/blue, green notebook, expressive trunk | Breaks problems into steps and helps organize data |
| Kiko, the clever turtle | Mint shell with geometric patterns, coral scarf | Debugs with patience, asks learners to retry and reason |
| Nila, the observant firefly | Dark teal body, soft yellow glow, tiny magnifying lens | Encourages checking evidence, testing assumptions, ethical thinking |
Use short authored dialogue only, not an AI conversation, no claim the character has feelings or knows the child, no “I missed you”/guilt. Companion choice, colors and earned cosmetic notebook stickers stored locally. Art direction: clear rounded shapes, warm expressions, bold outlines, inclusive neutral personality, readable at 48px, consistent front/side/action poses; local sprites, no external animation service. Create character-sheet assets with original designs, 4 expressions (curious, thinking, encouraging, celebration), scalable 2D illustrations, 1–2 frames of motion or small CSS movement. Provide still version by reduced motion.
- Home is a livable illustrated "Quest Trail": choose companion, four colorful world cards, Continue Adventure (only when saved), a visible growing skill collection, and a rotating optional "Try something new" challenge selected from previously reviewed content via deterministic local rotation. No mandatory daily login, limited-time reward or loss of streak.
- Each world has 4 illustrated landmarks (unit cards): nature garden/workshop, code crossing/pixel studio, data lab/water station, AI observatory/community lab. Completing mission makes its marker change to a recognizable completed visual, with label. Use normal list navigation as fallback; not an obstacle course.
- Learning Passport: collect transparent skill stamps tied to validated objective checks; a sticker can customize the cover (no wagering, money or chance). Revisit missions to improve understanding; optional alternative challenge variants (seeded, teacher-approved, solvable) with visible goals and instant positive feedback. No collection is time-limited.
- Ages 8–10: touch-friendly big cards, companion speech bubbles with very short instructions, playful object sounds optional/off, tap-to-select. Ages 10–12: richer simulation workbench, personal mission notebook, "scientist mode" controls and evidence visualizations; avoid babyish copy.
- Build two modes for each worksheet: Guided (step-by-step hints and examples) and Independent (hints on request, no time limits); both always available. Show "your work is saved on this browser" only after storage succeeds. Allow continue/reset current worksheet; draft persistence and review screen; offer "try a new version" with valid parameterized examples.
- Measure engagement using voluntary opt-in pilot observation and anonymized survey, not hidden surveillance. Test with children and teachers under appropriate permission. Desired experience: a child can explain what they learned, wants to choose a new mission, knows how to stop, and can return later without penalty.


---

# 03 | Browser-only technical architecture

## Recommended stack and constraints

| Layer | Proposed choice | Reason |
|---|---|---|
| Build | Vite + React + TypeScript (strict) | Static build, modular UI, typed content/evaluators |
| Navigation | React Router HashRouter or equivalent | Deep link/reload on static hosts without rewrite rules |
| UI | CSS custom properties/modules; accessible native primitives | Compact and themeable, no large UI framework required |
| State | React reducer/context for session; typed progress service | Predictable, testable transitions; avoid needless global state libraries |
| Data validation | JSON Schema + Ajv at build time, or equivalent fully implemented schema validation | Prevent invalid IDs, week ranges, configs and imports |
| Interactive boards | DOM + CSS Grid, inline SVG; Canvas for pixels when useful | Touch/keyboard and semantic alternative; clear visuals |
| Motion | CSS transitions; optional lazy animation library | Low resource, reduced-motion compatible |
| Charts | DOM/SVG chart or lightweight chart lib with editable data table | No chart API; explicit axes, units, values |
| Advanced visualization | Optional React Three Fiber + Three.js, lazy-loaded | Useful for cutaways/feeding sensor visualization only, not mandatory |
| Local ML | Pure TS k-nearest-neighbor with numeric features; Web Worker if heavy | Actual browser training/testing, reproducible, tiny, understandable |
| Storage | localStorage for small preferences/progress, IndexedDB optional for larger local portfolio | Zero cloud; graceful guest fallback |
| Tests | Vitest, React Testing Library, Playwright, axe integration | Algorithm, UI/keyboard, regression and accessibility |
| Offline | Optional local service worker or Vite PWA plugin, HTTPS/localhost only | Cache verified local build assets after first load |

Version choices should be verified against installed environment and current upstream docs, locked in package-lock.json and documented. No latest-version drift. Development dependencies can install at build time; production must not need npm, a server process, remote packages or credentials. Avoid Next.js server rendering, Firebase, Supabase, cloud services, hosted LLM calls, remote fonts/CDNs, analytics, external image services and WebSockets. Native local browser storage is not a server database.

### Static architecture diagram
```
STATIC HOST (files only)       build time: source → Vite → dist/
  index.html + JS/CSS + assets + curriculum JSON + synthetic datasets
                         |
                    Browser (same origin)
  +-------------------------------------------------------------+
  | React shell -> grade/unit/mission routes -> mission renderer |
  | content registry -> engine registry -> typed activity state |
  | pure evaluators -> hints/results -> evidence/artifacts        |
  | local classifier/worker, SVG/optional WebGL                  |
  | local progress service -> localStorage / optional IndexedDB  |
  | print and user-initiated JSON/CSV export/import               |
  | optional verified service-worker cache                       |
  +-------------------------------------------------------------+
       NO networked app logic, accounts, APIs or telemetry
```
Static deployment still requires an HTTP(S) static file host (or localhost for development). Opening index.html through file:// is not promised. If totally disconnected school use is needed, provide a preloaded PWA on secure origin or a local static file serving arrangement approved by school IT; no internet after all required resources cached. No cloud synchronization.

### Proposed repository
```
AGENTS.md
content/                   # preserve source-curriculum, canonical map, datasets
schemas/
docs/
prompts/
tools/
src/
  app/                     # layout, routing, error boundaries, theme
  components/              # accessible primitives, controls, feedback, step rail
  features/
    curriculum/            # typed loader, selectors, mission registry
    missions/              # MissionShell, step orchestration
    engines/               # pure engine contracts, evaluators; subfolders per engine
    teacher/               # cards, rubrics, print layouts
    portfolio/             # local evidence, export/import
    progress/              # storage adapter, migration, guest mode
    settings/              # consent/local preferences
    ml/                    # feature extraction, fit/test, model report, worker
  data/                    # imports/compiled mission configs
  styles/                  # tokens, themes, print, reduced motion
  assets/                  # locally bundled
  tests/
public/                    # only necessary static assets, manifest if PWA
e2e/
package.json
vite.config.ts
dist/                      # build output, no sensitive/runtime secrets
```
Data source of truth is content/curriculum-map.json; build imports it from src or validated generated data, no duplicate hand-maintained mapping. Create per-mission JSON lesson config files with instruction, example, challenge, hints, answer criteria and teacher material. The map is an index/spec, not final classroom text. Example mission config is in content/mission-example.json. Add matching strict schema for activity-specific configs. For every lesson ensure complete pedagogical review and not just map text pasted into UI.

### Type contracts (illustrative; adapt and test)
```ts
type Grade = 3 | 4 | 5 | 6;
type MissionStatus = 'not-started' | 'in-progress' | 'digital-complete' | 'artifact-pending' | 'reviewed';
type EngineResult = {
  objectiveChecks: Record<string, boolean>;
  feedback: { text: string; hintKey?: string };
  evidence: Record<string, string | number | boolean>;
  passed: boolean;
};
interface Engine<Config, State, Action> {
  init(config: Config, seed: number): State;
  reduce(state: State, action: Action): State;
  evaluate(state: State, config: Config): EngineResult;
  reset(config: Config, seed: number): State;
  serialize(state: State): unknown;
}
interface ProgressEnvelope {
  schemaVersion: number;
  curriculumVersion: string;
  profileId: string; // random local ID, not an account
  progress: Record<string, { status: MissionStatus; stars: 0|1|2|3; assisted: boolean; checks: Record<string, boolean>; }>;
}
```
Store only what is needed for continuity. Curriculum IDs stable across releases. Run a pure reducer, separate evaluate from rendering, seed RNG, explicit init/reset/undo/check, cap undo history, preserve draft when navigating. Grade copy is a data config, not embedded in mechanics. Render no raw untrusted HTML. Process locally generated reports with fixed typed fields, escape XML/CSV strings as appropriate. Validate imports against schema, limit byte size (e.g. 2 MB for progress bundle, 5 MB for approved image assets, ≤500 rows for CSV), MIME/content/dimensions, reject unknown code/HTML and invalid IDs. Never silently overwrite: show preview and choose merge or replace. Document conflict resolution (preserve highest verified mastery; do not double-count; review pending and provenance retained).

### Data lifecycle and privacy (privacy by design, not compliance certification)
Default use synthetic/fictional examples and anonymous random aliases; no collection of child's name, school roll number, contact, home address, precise location, student photos, voiceprints, device fingerprint, cookies for tracking or sensitive medical information. Real capstone measurements are limited to non-identifying quantities (e.g. aggregate waste weight, library visits per period); interview notes are offline and de-identified. Never require 50 personal survey records.
- Local-only storage needs clear notice: what is saved, browser/origin-specific, shared device visibility, storage loss, how to clear/export. Warn that an alias is not secure isolation. Let shared labs use guest mode with no persistent storage, explicit profile switch, supervised reset at end.
- No auto-upload, no background telemetry, no automatically generated public URL, no network calls to external tools. Teacher dashboard shows this device's data only. No promise of secure local assessment or tamper resistance; users can edit storage.
- Store attempts/checks/assistance and small non-identifying artifacts, not fine-grained keystrokes, continuous time tracking, personal reflections by default. Research logging separately opt-in and reviewed. Export on explicit user action, preview content, versioned JSON + printable summary. CSV export escapes formula injection for text starting = + - @ (preserve legitimate numeric negative fields). No raw input media in exports by default.
- Camera/microphone off and not required; safest launch omits them. If approved in a later phase, user gesture + permission + clear notice, process in memory on secure context, default local supplied assets, no recording/persistence/sending, stop all tracks on exit/denial, demonstrate equivalent no-device task. Do not collect identifiable children. Optional local upload of non-personal object images only; discard after session.
- Storage quota/unavailability: show "guest session, progress won't be saved", keep working memory; allow export. Corrupt record: validate and offer recover/reset, not crash. Use versioned migration; don't lose evidence silently. If two tabs edit, detect conflicting writes and communicate.

### Local AI specification (no cloud)
G4 comparisons: deterministic learner using teacher-approved attributes/examples; show rule vs sample learner. Image quality demo can be a controlled simulation clearly labeled as such unless actual classifier implemented.

G5 primary classifier: real supervised kNN running in browser. Start with curated non-personal object images (paper/plastic) or local synthetic feature cards. Extract normalized numeric features (e.g. average luminance, edge density, saturation, simple aspect ratio; for audio use locally bundled synthetic waveforms RMS/zero-crossing features only if approved), display what they mean, not magical vision. Fit stores training features and labels; choose odd k (default 3 or clamp to available n); predict by distances/tie-break deterministically; explain it is example-based learning. Include class variety, sample IDs, train/test split and ground truth. Never use test labels to tune before reporting; if iterating, introduce new held-out set for final check. Report N, correct/N, per-class accuracy with N, confusion matrix, example failures, vote fraction as a simple model score (not general probability or calibrated confidence), and compare before/after on fixed benchmark plus fresh holdout. Synthetic demo assets/data should be clearly labeled. Feature sample file is a starter model exercise, not evidence of real material classification. Build teacher-reviewed images/features for authentic module and include a local no-permission path. Optional no-device sound path uses packaged generated waveforms. No claim that a >85% result is guaranteed or generalizes. Keep data small and tests reproducible.

G6 neural network: educational CNN-inspired edge/feature view (3×3 Sobel or simplified filter; display resulting magnitude/grid values and edge threshold), then a visual small weighted-vote network using explicit weights, sums, activation and output. Explain not all nets work this way, and actual image classifiers may learn features. Show how changing a pixel/weight affects the next layer. Optional text sentiment mini-engine trains/classifies local fictional statements via bag-of-words kNN or Naive Bayes; explain negatives/sarcasm and limited dataset. No live chatbot or mental health inference.
G6 next-token exercise: count transitions in a tiny curated corpus, calculate conditional frequencies from counts, sample using deterministic seed with visual choices and optional temperature concept only if accurate. Label "tiny word-prediction model, not a full LLM." Demonstrate plausible-but-false completions using authored fictional claims and teacher-reviewed verification cards; no actual model service, no automatic factual certainty.

### Simulation timing and 3D
State machines step on explicit commands (simulation clock, not real time) and display equations/units. Irrigation model simulated moisture 0–100, decrement with evaporation, increment with watering and clamp; AUTO turns on only moisture <30 and not at 30; stop at threshold per specified rule; show water use, draw and result from same state. Traffic states finite (vehicle green ↔ amber ↔ red; pedestrian walk only vehicle red with safe phase); conceptual classroom simulator, not real traffic-control instructions. Keep all scores instructional. Pause and reset. 3D is optional: toggle on at mission, lazy-load chunk, device/WebGL detection and error fallback, use simple procedural meshes, DPR cap around 1–1.5, avoid physics engine and dynamic shadows, pause when offscreen. Same inputs and outcomes as 2D. Measure performance before introducing 3D.

### Offline and performance
Core base experience should run when third-party network disabled. If PWA offline is in scope, precache shell, all routes/chunks needed for curriculum, assets/data and version manifest after user chooses "prepare offline"; display readiness only after successful cache verification. Use scoped versioned caches, handle stale upgrades, prompt update rather than replacing mid-mission. No indefinite storage guarantee; cache can be evicted. Test offline reload and directly open all 16 units following cache preparation; test missing asset and recovery. Static first load requires reachable host. Avoid mixing subpath caches across versions. See release gate for quantitative targets.


### Interactive worksheet renderer integration
MissionShell owns a typed WorksheetSession reducer keyed by stable mission/task IDs. WorksheetCanvas maps task discriminators to registered, accessible components; reuse engine state rather than duplicate learner effort. Persist only bounded typed draft values and submitted checks; use a debounce for edits and flush on check/pause, with storage failures surfaced. Render a review page with edit/return actions and print from same data; schema drives both interactive and print. Objective checks use registered pure evaluator keys, not executable strings. Free response, diagram creativity, offline evidence and teacher review are explicit pending states. Validate all task configurations at build time and check coverage 59/59. Learners never need to download a worksheet to work on it.


---

# 04 | Interaction engine catalogue and implementation contract

Data-driven, modular engines. A mission may compose an engine, a challenge variant and reflection; engines render consistent reusable controls. The 59 mission blocks in the curriculum map are *not* identical multiple choice screens. They use these mechanics; teacher projects may use a structured artifact composer. In all engines provide initial instruction, one worked example, independent challenge, undo/reset, predictable evaluate, textual feedback, accessible inputs and evidence preview.

| ID | Engine & learner action | Model / correctness and evidence |
|---|---|---|
| sequence | Reorder recipes, routines, cycle/stage cards; split a task | Represent prerequisite constraints or explicit valid sequences; check each adjacent/dependency relation, accept alternate correct orders when applicable; output ordered illustrated flowchart. Cycles allow valid rotations only when task allows. |
| grid | Program arrow steps, run/step/pause, debug | Board with start/goal/obstacles and allowed actions; deterministic interpreter handles bounds, loops (G4+), collisions and step limit; pass if goal reached legally; show trace and error location. |
| sort-pattern | Select attributes, classify objects, extend repeating tile/number sequences | Object feature tags, allowed categories and rule mode; multi-label/ambiguous objects handled explicitly; pattern generator expected sequence; output grouping and rule. |
| tree | Build Yes/No questions and leaves, test examples | Tree nodes with allowed predicates; acyclic, complete branches, deterministic traversal; test unseen labeled examples; output tree and mismatches. |
| ipo | Map sensor → processing rule → output; compare device types | Given scenario and expected relation; explain broom/fan/manual vs sensor-driven automation, not all automated machines are AI; smart device card. |
| blocks | Arrange original event, repeat, condition, variable blocks and run | Typed mini AST, no arbitrary JS/eval; bounded repeat iterations (e.g. 100) and step budget; event semantics, deterministic state; display computed trace; export block diagram. |
| privacy | Sort fictional details, evaluate sharing/context/kindness, create routine | Scenario-based choices with contextual explanations, no real details requested. Balanced routine is a reflection, not prescriptive hours or punitive scoring. |
| traffic | Build conditional phases and simulate pedestrian requests | Finite state model; prohibit simultaneous conflicting green/walk, verify transition and safe stop state; pass all scenario tests, never imply deployable traffic logic. |
| binary | Toggle 5 bits, reveal 8×8 pixel rows, encode/decode | 16/8/4/2/1 weights left to right; decimal 0–31; source scope 1–31 with zero explained; 64-bit grid, exact dimensions and pattern; output encoded/decode postcard. |
| chart | Enter non-identifying tallies, build axes or charts and infer trends | Validate numbers/units, compare computed counts/sum/average; chart updates from same source table; require reason, export safe CSV/chart. |
| rule-vs-example | Compare rule predicates and sample learner, test exceptions | Given bird rule/labels and attribute vector; show rule failure, example prediction and why; test on penguin/bat, cannot prove all true labels from single feature. |
| classifier | Select diverse labeled examples, train, hold-out test, compare conditions | Actual small local fit/predict described in technical guide; check train/test disjoint IDs, n and class distribution; output confusion table, measured accuracy, vote score and failures. |
| media-check | Inspect fictional images/claims, apply Stop–Look–Ask | Choose source, corroboration, trusted adult/teacher; show that odd fingers or unusual imagery are not definitive; output verification checklist. |
| ecosystem | Use coordinates/events to model simple food chain | Grid coordinate convention explicitly labeled; bounded movement and sequence; teacher-reviewed arrow direction (energy flow vs "eats"); export trace/diagram. |
| irrigation | Change moisture, thresholds, water budget; test conditions | moisture clamp 0–100; explicit step; at 29 AUTO on, at 30 off for rule "<30"; rainfall/evaporation scenario; compare water used and goal, no farming advice. |
| data-clean | Identify missing, invalid, duplicate, anomalous and inconsistent data | Never assume all outliers invalid; use declared scenario ranges and flags; preserve source row; legitimate extremes can be kept with reason; output before/after, imputation decisions and summary. |
| fairness | Manipulate sample representation, compare subgroup error | Same locked benchmark used before/after, per-group N and error rates, fresh holdout afterward; small sample caveat; show how biased samples affect prediction, not protected-trait inference. |
| pixels-edges | Toggle/inspect pixel matrix and filter features | Small grayscale matrix, documented kernel/padding, compute reproducible edge response, show intermediate grid; binary pixel exercise for accessible alternative. |
| neural | Change feature weights and threshold, observe propagation | Explicit inputs, weighted sums, activation (e.g. threshold or sigmoid), explain toy network; every step numeric/text as well as visual. |
| text-predict | Observe next-word counts, adjust corpus, sample | Exact counts/sum to probabilities, show unknown-context fallback, seed sampling; distinguish likelihood from truth; output predictions/frequency chart. |
| fact-check | Highlight suspicious claims and match reviewed evidence | Fixture-based claims and short attributed source cards, statuses supported / contradicted / insufficient, require reason and citation; don't hallucinate sources; no generic internet fact checker. |
| prompt-ethics | Improve prompt cards and classify academic-use examples | Authored comparison of vague vs specific/context/output prompts; no LLM output claim; accept multiple reasoned outputs with rubric; discuss attribution. |
| ethics | Trace local data paths, review automation trade-offs, human decision stop | Fictional apps and situations; no precise personal data entry; multi-criteria trade-offs and human-review checkpoint. Review reasoned answers, not binary judgments in contested scenarios. |
| project | Guided offline/project artifact builder, bounded local templates | Define problem, plan, test, record evidence and reflections; report or printable card. Never claim a free-text or human review component validated automatically. |

Registry count: 24 engines. Consolidate shared primitives, validators and simulations. Project engine configurable; grade 3 smart bag/waste sorter, grade 4 dataset and showcase, grade 5 audit report/model audit and grade 6 capstone have distinct templates/fields.

## Vertical slice: Grade 3 Unit 3.1
- Mission G3-U1-M1: lemon-water task, order illustrated prerequisite cards, then repair a changed sequence; use optional audio-free text; print flowchart. Map discusses recipes but teacher reviews fixed task constraints. Use the fully worked example in content/mission-example.json.
- M2: butterfly life cycle, choose and arrange egg → larva → pupa → adult; discuss recurring life cycle and decomposition; nature flowchart project includes separate six-step scenario such as an explicitly defined plant-care process.
- M3: navigate classroom garden grid. Start (0,0), goal (2,1), obstacle (1,0), arrows; valid down/right/right with y increasing downward; invalid right hits obstacle. Display commands and step result; offline safe floor-grid exercise.
- M4: debug a scrambled science/recipe process, identify invalid relation, fix and explain; print six-step flowchart. Learner can replay/modify.
- Vertical slice gate: user selects Grade 3 → unit 3.1 → mission, selects/reorders by keyboard, taps Check, receives specific feedback, completes novel challenge, prints artifact, returns with saved progress; run under external network block and storage-denied mode.

## Core case-based challenge specifications
**4.1:** 4 repetitions of claps/taps; same trace produced by Repeat 4 and four explicit actions. Traffic scenario request should cause transition to safe vehicle-red before walk. Show condition state above board, not animation alone.
**4.2:** 5-bit 10101 → 21; pixel encoding exact 8 row strings of 8 bits. Show bit order, decode challenge and printable pixel postcard. Offline survey aggregate fruit/transport tallies, not individual student details.
**4.3:** one rule "can fly" wrongly includes bats and excludes penguins; add examples and label correct species. Example learner trained only on typical birds tested on exceptions. Uncertainty is visible; unclear examples invite more information.
**4.4:** fictional odd image and rumour. Student selects Stop, scrutinizes source, asks a trusted adult. “Looks normal” is not sufficient. For footprint examples, distinguish persistence of copies from claim all online traces never disappear.
**5.1:** learner sets soil moisture 29, threshold 30, observes watering; equal case 30 false. Modify rainfall/evaporation step; graph moisture and water consumption, report efficiency under simulated conditions. Food chain coordinate grid uses explicitly stated coordinate system.
**5.2:** dataset sample-data.csv contains intentional missing value, duplicate, suspicious 500°C and plausible high usage. Student chooses flag/remove/correct with supplied evidence, not arbitrary smoothing. Computed chart from cleaned data, three recommendations grounded in quantities; identify limits of audit.
**5.3:** package a real small dataset of non-personal material images or synthetic audio; select examples, train, test locked independent set, compare changed backgrounds. Show training class count, correct/total, confidence-like vote score, individual failure and uncertainty. Never use ground-truth test labels in training. Template sample-classifier.json supplies a small controlled feature fixture and no real-world performance claim.
**5.4:** compare skewed vs balanced training on same held-out samples; report per-class results and class/group representation; try diverse feature conditions. Curriculum goal above 85% is a debiasing challenge, not guaranteed or proof of fairness. New holdout to avoid tuning bias. Real accent/different-age voice discussion is classroom scenario only, not voice profiling.
**6.1:** edge response from known pixel patch, explain numerical weights, demonstrate threshold edge/no-edge. A toy neural vote may change output when weighting changes, not human visual perception equivalence. Text sentiment example handles limited words, negation/sarcasm failures; output neutral/uncertain option.
**6.2:** given context with counts 3:1, visualize probability 75%/25%; sample seeded and show no factual guarantee. Fictional history/science claims with approved sources supplied locally; source citation exercise and prompt refinement.
**6.3:** chart path from fictional app permission to collection to storage/share; user chooses minimal permission. Debate AI essay grading/health diagnosis: human authority and review checkpoints; no clinical recommendations. Draft 5 rules with evidence and review.
**6.4:** capstone wizard has 5 steps aligned to weeks, problem statement/stakeholders, data plan and ≥50 non-identifying real observations (offline), template-based prototype or imported non-personal summary, three failure/fairness risks with human safeguards, pitch and ethics card. Example projects: aggregate canteen waste, library shelf sorting, accessibility observation checklist without filming persons, campus energy waste. Use a clearly labeled synthetic practice dataset separately; real target cannot be auto-verified. Prototype options: rule tree, browser simulation, small classifier, printable design. Portfolio captures decision/metrics and rubric; teacher validates demo.

## Engine state and feedback rules
- Intro/example never reveals challenge answer before attempt unless user chooses worked solution; then classify as assisted. Equivalent challenge variant required for independent mastery.
- Every objective check names why it passes/fails; feedback on intermediate state should not falsely declare completion. Store check IDs stable. No invented accuracy, score or badges.
- For free-form/reflection, show a checklist and teacher rubric; distinguish “submitted/self-checked” vs “reviewed.” Avoid arbitrary AI auto-grading. Provide structured fields and paper option, not required typing for G3.
- Randomized scenarios use seed and stable test fixtures; generated puzzles are solvable, ensure at least one valid solution by construction. Infinite-loop/bounds protection. Provide retry without penalties. Restart resets current activity only, not profile, unless user explicitly chooses delete.


---

# 05 | Worksheets, teacher delivery, assessment and R&D protocol

## Worksheet architecture
Every one of the 59 mission blocks receives an interactive worksheet whose components are reusable and grade-appropriate. For each mission build:
1. A short scenario and one learning objective; a guided worked example.
2. A set of 3–6 tasks for G3–4 or 4–8 scaffolded tasks for G5–6 (design targets, adjust by complexity), including at least one novel application.
3. A response area matched to task type: selectable cards, short number input, reorder, label, diagram/tree builder, pixel drawing with accessible grid controls, editable chart/data table, test-case logger, or reflection/checklist. Use a structured text field only where appropriate; no unnecessary typing for younger pupils.
4. An editable “My work” page with per-question state (draft / checked / needs revision / review pending), specific feedback, retry, local autosave if permitted, and optional print/export.
5. A local artifact composer that accepts only safe typed data: e.g. ordered flowchart, rule tree, charts, dataset summary and test report, editable charter or capstone board. Do not rely on arbitrary uploads or third-party docs.

All these must be possible in-interface. The worksheet has a teacher-print view as a convenience for unplugged periods; no external download is required to complete it. Online and paper evidence may be combined; a learner can enter non-identifying observations obtained during offline work. Teacher review checklist distinguishes verified offline evidence from self-declared work. Build worksheet blocks driven by JSON using a discriminated union (type: choice, multiChoice, reorder, match, number, shortText, grid, tree, table, chart, drawing, reflection, checklist, engineState, artifact). Include stable task ID, prompt, prompt-level accessibility labels, constraints, evaluator key, answer/correctness rule, feedback variants, hint ladder, support for open response rubric, and printable rendering. Review answer keys and rubrics before UI release. Do not expose proprietary school content or claim effective security of local answer keys; in-browser assets can be inspected.

### Teacher cards for every mission
Grade, subject integration, week span and total/plugged/unplugged minutes; objective; prior knowledge; setup/materials (low-cost); unplugged facilitation; screen activity; worksheet instructions; example solution(s) and valid alternatives; misconceptions; differentiation, accessibility/no-device options; formative check; evidence/rubric; extension and homework only if optional; “avoid personal data” reminder. Teacher can project app without invoking student profile. Print CSS yields A4 pages with headings, writing space, readable black-white controls, and no clipped diagrams. Every online worksheet also has a readable printable version for offline participation.

### Assessment policy
Separate correctness, assistance, artifact review and completion. Proposed four-tier rubric per objective:
- **Beginning (0):** no evidence of the objective yet, or misconception.
- **Developing (1):** partial correct evidence or guided performance.
- **Applying (2):** independently meets objective in main challenge.
- **Transferring (3):** applies to novel case and explains/justifies with evidence.
Use only as formative guidance, not high-stakes grading. For auto-checkable tasks show correct/total and objective-level criteria; no score from time, clicks, or retries. Human-reviewed artifact criteria: concept accuracy, reasoning/test evidence, clarity of representation, responsible use. G3–4 simple icon + words; G5–6 rubric table with examples. Independent performance after hint on a different challenge is eligible for independent mastery; display prior assisted check accurately. Teacher mode can enter "reviewed locally" with confirmation, but local reviews not authenticated or institution-grade records. Export individual anonymous profile progress or a local class aggregate if enabled explicitly; not centrally merged.

### Capstone evidence checklist (Grade 6)
- Problem: local community context, stakeholder need without names; success criterion measurable.
- Data: count at least 50 safe real observations; type/units, collection context, missing or invalid values, sampling limits. Teacher verifies count/provenance, not software guessing.
- Prototype: functional inline tree/simulation/classifier template or described offline build; input/output, known assumptions, demos.
- Risk: three failure/fairness conditions, each with test, observed outcome, and proposed human-in-the-loop safeguard.
- Demo: five-minute team presentation, live prototype, ethical card, self-reflection and reviewed rubric. In-app editable pitch board and export; no required slide-making service.
- Evaluate each of four criteria 0–3; teacher selects grade-specific criteria, record review state and evidence, no fully automatic marks for ethics or open-response tasks.

## R&D and implementation evaluation
Use an educational design-based research cycle: jointly design classroom tasks → pilot in small sessions → observe usability and learning evidence → revise → repeat in larger class. Before collecting evaluation data involving children, obtain institution/school approval and appropriate guardian consent/child assent per applicable requirements; ethics/legal review if needed. The app is not research consent infrastructure. Default to local-only, no automated analytics. If formal study approved, extract minimal de-identified, aggregated outcomes via supervised, explicit export. Never capture names, faces, voices, precise location, contact details, or identifiable free text in the product research dataset. Retain research files only in approved institutional storage; set retention/deletion and access arrangements outside app. Allow participation in learning without research participation, no disadvantage.

### Questions and indicators
| Question | Measure | Collection (manual/opt-in) |
|---|---|---|
| Do students learn the targeted CT/AI objective? | Matched pre/post low-stakes concept questions; artifact rubric; error taxonomy | Teacher scores paper or local anonymous form; compare matched concept and equivalent transfer task |
| Are learners motivated to return? | Voluntary return/choice of optional replay, student-rated enjoyment/competence, teacher observation of engagement | Facilitator tally with consent; short anonymous age-appropriate 3-point/5-point survey, no tracking by default |
| Can diverse learners use it? | Task-completion rates, help requests, accessibility barriers, keyboard/touch usability | Observed sessions with permission, accessibility checklist |
| Is the site compatible with low-resource schools? | Time to load, device/browser performance, no external network, offline readiness, storage failures | Test on actual baseline devices; no child telemetry |
| Does digital work preserve pedagogy? | Lesson plan minutes, unplugged participation, artifact quality, teacher readiness | Teacher planning and observation; no screen surveillance |
| Are AI concepts understood accurately? | Distinguish confidence from accuracy, train/test, bias and human oversight; counterexample reasoning | Age-specific scenario questions and reviewed artifacts |

Suggested staged pilot (proposed, not implemented): 1–2 teachers review content and accessibility; small supervised learner usability sessions across ages/devices; one unit pilot with pre/post and transfer assessment; revise based on friction; extend across grades. Choose actual sample, design, comparator and analysis with research lead; if causal claims are desired, use appropriate comparable groups and account for clustering, baseline and confounding. Report counts, missingness, variability and limits; do not fabricate expected gains or infer causality from simple before/after. Publish only de-identified aggregate findings. Include teacher feedback and children's optional input on characters, colors and usability; no pressure to return, no psychological profiling. 


---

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
