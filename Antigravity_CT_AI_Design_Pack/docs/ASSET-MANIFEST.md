# CT Quest — Asset & Attribution Manifest

All assets are locally bundled into `dist/` at build time. Zero remote CDNs, third-party image hosts, or external font endpoints are loaded at runtime.

| Asset Path | Category | Source / Author | License | Alt Text / Usage |
|---|---|---|---|---|
| `src/assets/brand/ct-quest-emblem.svg` | Brand icon | Original SVG authored for CT Quest | Project original | Decorative (`alt=""`, paired with text "CT Quest") |
| `src/assets/worlds/grade-3-world.svg` | Grade 3 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated school garden with stepping-stone arrow grid, terracotta sapling pot, butterfly, leaves, and monsoon cloud. |
| `src/assets/worlds/grade-4-world.svg` | Grade 4 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated courtyard with geometric rangoli, traffic crossing signal, 4-by-4 pixel mosaic lantern, and loop block tile. |
| `src/assets/worlds/grade-5-world.svg` | Grade 5 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated science station with bar chart board, drip-irrigation tank and potted plant, moisture dial, and fruit specimen tray. |
| `src/assets/worlds/grade-6-world.svg` | Grade 6 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated rooftop observatory with neural network layers diagram, ethical balance scale, pixel magnifying lens, and checklist shield. |
| `src/assets/companions/tara.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Tara the curious myna with a golden beak, indigo wing accents, and an explorer satchel. |
| `src/assets/companions/binni.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Binni the inventive lavender-blue elephant holding a green field notebook. |
| `src/assets/companions/kiko.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Kiko the clever turtle with a mint geometric shell and a coral scarf. |
| `src/assets/companions/nila.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Nila the observant dark-teal firefly with a warm yellow lantern glow and a tiny magnifying lens. |
| `@fontsource/atkinson-hyperlegible` (bundled `.woff2`) | Local body font | Braille Institute via Fontsource | SIL Open Font License 1.1 | Bundled locally into `dist/assets/` by Vite; zero remote font requests. |
| `@fontsource/fredoka` (bundled `.woff2`) | Local kid-friendly display heading font (Home & Grades 3–4) | Milena Brandão / Hafontia via Fontsource | SIL Open Font License 1.1 | Bundled locally into `dist/assets/` by Vite; warm rounded letterforms for ages 8–10; zero remote font requests. |
| `@fontsource/nunito-sans` (bundled `.woff2`) | Local heading font (Grades 5–6 & fallback) | Vernon Adams & contributors via Fontsource | SIL Open Font License 1.1 | Bundled locally into `dist/assets/` by Vite; crisp notebook headings for ages 10–12; zero remote font requests. |
| `lucide-react` (bundled inline SVG) | UI icons | Lucide contributors | ISC License | Decorative icons (`aria-hidden="true"`) paired with accessible labels. |
| `@fortawesome/free-solid-svg-icons` + `@fortawesome/react-fontawesome` (tree-shaken inline SVG) | Grade world & badge icons | Fonticons, Inc. (Font Awesome Free) | CC BY 4.0 (icons) / MIT (code) | Tree-shaken SVG medallions (`seedling`, `puzzle-piece`, `flask`, `scale-balanced`, `award`, `compass`) bundled locally with `aria-hidden="true"`. |
