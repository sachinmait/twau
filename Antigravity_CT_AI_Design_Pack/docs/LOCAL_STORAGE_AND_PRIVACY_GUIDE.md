# CT Quest — Local Storage, Export/Import & Child Privacy Guide

CT Quest is engineered from the ground up as a **browser-only, zero-backend, child-safe static application**. No student accounts, passwords, servers, cloud databases, analytics SDKs, or external AI APIs exist anywhere in the codebase or production bundle.

---

## 1. Zero-PII & Zero-Transmission Guarantees

- **No personal identifiers requested or stored:** Learners use an anonymous local alias (default `Explorer 1`, max 24 characters) or **Guest Mode**. Every alias input and teacher banner explicitly reminds users never to enter real full names, roll numbers, email addresses, or home addresses.
- **No camera, microphone, location, or biometric permissions:** Grade 5 object classification and audio/fairness lessons run on locally bundled non-personal synthetic/curated datasets (`MATERIAL_SPECIMENS`, `FRUIT_SPECIMENS`) and never request `getUserMedia`.
- **Zero outbound runtime requests:** All fonts (`Atkinson Hyperlegible`, `Nunito Sans`), SVG illustrations, curriculum data, and ML algorithms are packaged locally inside `dist/`. Every Playwright E2E spec asserts `externalRequests === []`.
- **Not synchronised automatically:** Progress is stored solely in the current browser on the current device. Switching browsers, clearing browser site data, or changing computers does not transfer progress unless the learner exports and imports a JSON backup manually.

---

## 2. Local Data Storage Lifecycle (`src/features/progress/storage.ts`)

| Mechanism | Key / Scope | Behaviour |
|---|---|---|
| **Primary persistence** | `localStorage['ct-quest-state-v1']` | Stores versioned `ProgressEnvelope` (`schemaVersion: 1`, `curriculumVersion`, `profileId`, anonymous `alias`, `guestMode`, `lastVisitedRoute`, `preferences`, `progress`, `drafts`). |
| **Guest Mode** | React memory only | Enabled via Settings (`/#/settings`). Writes zero data to `localStorage`; ideal for shared school lab computers. |
| **Storage-denied / quota fallback** | Automatic in-memory fallback | If browser privacy settings block `localStorage` or quota is exceeded, CT Quest automatically switches to safe in-memory mode (`Storage: memory-only`) and remains 100% playable (verified in `e2e/phase2.spec.ts` with `localStorage.setItem` mocked to throw `SecurityError`). |
| **Corrupt JSON recovery** | Automatic safe reset | Invalid or truncated JSON in `localStorage` falls back cleanly to a fresh envelope without crashing the app (verified in `src/tests/storage.test.ts`). |
| **Explicit data deletion** | `Settings -> Clear Local Data` | Requires a two-step confirmation click before wiping `ct-quest-state-v1` and resetting to `Explorer 1`. Does not affect other websites. |

---

## 3. Versioned JSON Backup Export & Safe Validated Import (`src/features/progress/exportImport.ts`)

Learners and teachers can move local progress between devices using Settings (`/#/settings`):

1. **Export JSON Backup (v1):** Downloads `ct-quest-backup-<profileId>.json` wrapped in `{ exportFormat: 'ct-quest-backup', schemaVersion: 1, exportedAt, envelope }`.
2. **Import with Mandatory Preview:** Before overwriting local state, `parseAndValidateImportJson()` checks:
   - **Size cap:** Rejects payloads exceeding **512 KiB** (524,288 bytes).
   - **Prototype-pollution defence:** Rejects `__proto__`, `constructor`, and `prototype` keys.
   - **Executable / unsafe HTML defence:** Rejects `<script`, `javascript:`, `onerror=`, `onload=`, `<iframe`, `<object`.
   - **Schema & mission ID validation:** Verifies `schemaVersion === 1`, strips unknown mission IDs, clamps star counts (`0–3`), sanitises alias length (`≤ 24` chars), and requires an explicit **Confirm & Restore Backup** click after inspecting the preview summary (alias, completed missions, independent mastery count, saved drafts).

---

## 4. Formula-Safe CSV Progress Export & Printable A4 Portfolios

- **Safe CSV Export (`exportProgressToSafeCsv`):** Exports all 59 missions with grade, unit, title, status, stars, assistance flag, and local teacher review state. Any cell starting with spreadsheet formula trigger characters (`=`, `+`, `-`, `@`, `\t`, `\r`) is prefixed with a single quote (`'`) to prevent CSV formula injection in Excel, LibreOffice, or Google Sheets (verified in `src/tests/phase7-data-offline.test.ts`).
- **Grade 6 Capstone CSV Import (`capstoneEngine.ts`):** Additionally blocks files/pastes containing PII column headers (`name`, `email`, `phone`, `address`, `roll`, `aadhaar`, `student_id`) and caps row counts safely.
- **Printable A4 Portfolios & Worksheets (`src/styles/print.css`):** Learners and teachers can print clean A4 worksheets, Skill Passport portfolios, Capstone Pitch Boards, and Teacher Facilitation Cards directly from the browser using native print (`window.print()`), without external PDF services.

---

## 5. Verification Evidence

- **Unit tests:** `src/tests/storage.test.ts` (4/4 pass) and `src/tests/phase7-data-offline.test.ts` (4/4 pass — JSON round-trip, script/prototype/oversize rejection, CSV formula neutralisation).
- **Browser E2E tests:** `e2e/phase2.spec.ts` (blocked `localStorage` fallback) and `e2e/phase7.spec.ts` (rejecting `<script>` backup, previewing and restoring valid v1 backup, verifying persistence across `page.reload()`).
