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
