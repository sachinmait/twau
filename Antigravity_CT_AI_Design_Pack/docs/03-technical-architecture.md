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
