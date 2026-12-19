# CT Quest — Research & Development Synthesis and Future Development Roadmap

This document synthesises the pedagogical and technical R&D architecture of CT Quest (Section 9.5) — clearly distinguishing **implemented capabilities** from **proposed educational hypotheses awaiting empirical validation** — and outlines a disciplined roadmap for future expansion.

---

## 1. Research & Development Architecture Synthesis (Section 9.5)

### Implemented Technical & Pedagogical Capabilities (Verified)
- **Curriculum foundation:** Complete Grades 3–6 progression (4 grades, 16 units, 59 missions, 32 weeks/grade) maintaining exact 80/20 unplugged/digital hours in Grades 3–4 and 50/50 in Grades 5–6.
- **Character-led instructional framework:** Four original virtual mentors (**Tara**, **Binni**, **Kiko**, **Nila**) aligned to an 8-stage self-paced cycle (`Discover`, `Understand`, `Watch & Learn`, `Guided Practice`, `Independent Challenge`, `Feedback & Remediation`, `Reflect & Create`, `Progress`) with 6 visual expression badges and British English Indian-schoolteacher copy.
- **Rule-based adaptive learning:** Pure client-side state machine (`src/features/adaptive/adaptiveEngine.ts`) implementing 7 non-punitive adaptive responses, 5-level progressive `Need Help?`, separation of assisted completion from independent mastery, optional mastery extensions, and break-resumption recaps.
- **Interactive worksheet architecture:** 24 deterministic pure TypeScript engines driving `WorksheetCanvas` across all 59 missions with local draft saving, editable review, A4 print, and accessible non-drag alternatives.
- **Browser-based simulations & genuine local ML:** Real 24×24 RGB pixel feature extraction and kNN classifier (Grade 5), strict-boundary drip irrigation and immutable CSV auditing (Grade 5), 3×3 edge convolution, weighted neural arithmetic, Laplace-smoothed Naive Bayes, explicit corpus-frequency bigram model, fact-checking, and 5-phase community capstone (Grade 6) — all computed live in-browser with zero external APIs.
- **Static-only privacy-preserving architecture:** Self-contained static Vite SPA (`base: './'`, `HashRouter`), locally bundled SIL OFL fonts (`Atkinson Hyperlegible`, `Fredoka`, `Nunito Sans`), tree-shaken local SVG icons, anonymous aliases, Guest Mode, validated JSON/CSV export-import, opt-in same-origin Service Worker caching, zero PII, zero camera/mic, and zero telemetry.

### Proposed Educational Benefits vs. Empirically Verified Outcomes
- **Verified through automated & QA testing:** Functional correctness, mathematical accuracy of simulations/ML, zero third-party network calls, WCAG 2.2 AA automated compliance (`0` axe violations in Chromium), responsive stability (`320px–1440px`), and offline/subpath resilience.
- **Proposed (NOT yet empirically demonstrated):** Actual student conceptual learning gains, reduction in classroom teacher workload, long-term voluntary student revisit rates, and real-world comprehension across diverse rural/urban Indian classrooms. These hypotheses must be evaluated through the ethics-approved pilot in [RESEARCH_PILOT_PROTOCOL.md](./RESEARCH_PILOT_PROTOCOL.md).

---

## 2. Structured Future Development Roadmap

### Milestone R1 — Pre-Launch Human Certification (Immediate Next Gate)
1. Complete independent Indian schoolteacher editorial review of all 59 answer keys, rubrics, and fictional fact-check source cards (`U-06`).
2. Execute manual assistive-technology testing on **VoiceOver (macOS/iOS)**, **NVDA (Windows)**, **ChromeVox (Chromebook)**, and **TalkBack (Android)**.
3. Verify Safari/WebKit and Firefox rendering, A4 print pagination, and PWA offline persistence on representative low-cost school tablets and lab PCs.

### Milestone R2 — Ethics-Approved Classroom Pilot & Iteration
1. Obtain school permissions, guardian consent, and child assent for a 4–6 week Grade 3–6 pilot using [RESEARCH_PILOT_PROTOCOL.md](./RESEARCH_PILOT_PROTOCOL.md) and [RESEARCH_INSTRUMENTS.md](./RESEARCH_INSTRUMENTS.md).
2. Refine any missions scoring below Level 3 on the Independent Learning Observation Rubric or showing high conceptual teacher-intervention counts.
3. Publish honest, de-identified pilot findings (including limitations and negative findings) without modifying CT Quest's zero-tracking invariant.

### Milestone R3 — Multilingual Indian Language Packs
1. Externalise UI strings and mission JSON text into clean locale packs while keeping pure engine logic untouched.
2. Author teacher-reviewed **Hindi (`hi-IN`)** and priority regional Indian language packs (preserving consistent bilingual technical glossary terms and zero mixed-language fallback screens).

### Milestone R4 — Curriculum & Authoring Expansion
1. Extend optional mission packs for **Grades 7–8** (e.g., decision-tree depth & overfitting, linear regression on local environmental CSVs, algorithmic fairness audits, and open civic data capstones) following [CONTENT_AUTHORING_GUIDE.md](./CONTENT_AUTHORING_GUIDE.md).
2. Build an optional local browser-only **Teacher Mission Pack Previewer** validating custom teacher-authored mission JSON files against `schemas/mission-config.schema.json` locally without any backend server.
