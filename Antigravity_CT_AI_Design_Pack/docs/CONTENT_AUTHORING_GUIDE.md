# CT Quest — Content Authoring & Future Expansion Guide

CT Quest is **data-driven**: 59 missions share 24 reusable pure TypeScript engines and a unified `MissionShell` + `WorksheetCanvas` architecture. New lessons, missions, worksheets, hints, or entire grade bands can be authored cleanly as validated JSON files without redesigning the application.

---

## 1. How the Data-Driven Architecture Works

1. **Curriculum Manifest (`content/curriculum-map.json`):** Authoritative registry of grades, units, hours, weeks, unplugged/digital minute splits, and mission metadata (validated by `schemas/curriculum.schema.json` and `python3 tools/validate_curriculum.py`).
2. **Mission Config JSON (`src/data/missions/g<grade>/u<unit>/<MISSION_ID>.json`):** Complete self-paced lesson specification (validated by `schemas/mission-config.schema.json` and `node tools/validate_configs.mjs`).
3. **Mission Registry (`src/data/missions/registry.ts`):** Maps each `missionId` string to its imported JSON config.
4. **Reusable Engines (`src/features/engines/`):** Pure deterministic evaluators (`sequence`, `grid`, `sort-pattern`, `tree`, `ipo`, `blocks`, `privacy`, `traffic`, `binary`, `chart`, `rule-vs-example`, `classifier-demo`, `media-check`, `ecosystem`, `irrigation`, `data-clean`, `classifier`, `fairness`, `ethics`, `pixels-edges`, `neural`, `text-classifier`, `text-predict`, `fact-check`, `prompt-ethics`, `capstone`).

---

## 2. Authoring Checklist: Creating Each Learning Component

| Component | Where to Author | Standards to Follow |
|---|---|---|
| **New Lesson Metadata** | `content/curriculum-map.json` | Define `id`, `weeks`, `title`, `engine`, `digitalActivity`, `offlineTask`, `interactiveWorksheet`, `evidence`, `objective`, `teacherReviewRequired`, `pluggedMinutes`, `unpluggedMinutes`. Preserve grade screen-time ratios. |
| **Stage A Discover & Stage B Understand** | `connect` and `understand` in mission JSON | Start with a familiar Indian everyday situation + prediction question (`connect`). Keep `understand.explanation` concise (minimum necessary explanation), add `everydayExample` and `keyRule`. |
| **Stage C Watch & Learn** | `workedExample` in mission JSON | Provide 2–4 interactive steps (`label`, `detail`, `whyItWorks`) that Binni walks through pausably and repeatably. |
| **Character Dialogues** | `companion` + `src/features/companions/companions.ts` | Match stage roles: Tara (Discover/Understand), Binni (Watch & Learn/Offline), Kiko (Debugging/Hints), Nila (Reflection/Passport). Use calm Indian-schoolteacher British English; **zero AI filler**. |
| **Interactive Worksheets & Assessment Rules** | `worksheet[]` + `completion` in mission JSON | Combine objective tasks (`choice`, `match`, `reorder`, `grid`, `binary`, `irrigation`, `classifier`, etc.) with `reflection` and `artifact`. List auto-evaluated IDs in `completion.objectiveTaskIds`; set `completion.noTimeScore: true`. |
| **5-Level Progressive Hints & Remediation** | `hint` + `hintLadder` on every objective task | Provide `guidingQuestion` (Level 1), `recall` conceptual clue (Level 2), `highlight` step clue (Level 3), `workedExample` similar example (Level 4). `HintLadderBox` + `adaptiveEngine.ts` automatically handle Level 5 explanation + fresh practice invitation. |
| **Additional Challenges / Replay Variants** | `replayVariant` on tasks | Provide an alternate problem using the same engine so learners completing with assistance get fresh independent practice. |
| **Simulation Configurations** | Task `config` object | Configure engine parameters (`threshold`, `initialMoisture`, `grid`, `cards`, `requiresBefore`, `weights`, `corpus`, etc.) strictly as declarative JSON. |
| **Learning Artifacts & Self-Rubrics** | `type: "artifact"` / `type: "reflection"` + `rubric[]` | Always supply `starterStems` or structured step builders so children never face a blank wall, plus a clear self-evaluation rubric and honest `reviewRequired: true` for open-ended work. |
| **Offline Activity & Supervision** | `offline` + `teacher` in mission JSON | Include `materials`, `checklist`, `safetyNote`, `supervision`, `independentAlternative`, `expectedSolutions`, `misconceptions`, `differentiation`, and `noDeviceOption`. |
| **Adding a New Grade Level (e.g., Grade 7)** | `curriculum-map.json`, `tokens.css`, `gradeMeta.ts`, `src/data/missions/g7/` | Add a grade world token block `[data-grade='7']` in `tokens.css`, add a local original SVG cover in `src/assets/worlds/`, register new configs in `registry.ts`, and add a Vite chunk in `vite.config.ts`. |

---

## 3. Complete Worked Example: Adding a New Mission Using an Existing Engine (`irrigation`)

Suppose a school wants to add a new Grade 5 mission **`G5-U2-M4` ("Monsoon Rainwater Tank Controller")** reusing the existing `irrigation` simulation engine — **zero React or engine code changes required**.

### Step 1: Author `src/data/missions/g5/u2/G5-U2-M4.json`

```json
{
  "missionId": "G5-U2-M4",
  "lessonVersion": 1,
  "title": "Monsoon Rainwater Tank Controller",
  "scenario": "A school courtyard rainwater tank waters saplings only when soil moisture drops strictly below the threshold.",
  "objective": "Test boundary moisture values and compare water efficiency under rainy and dry steps.",
  "companion": "Binni",
  "connect": {
    "story": "After a light monsoon shower, the soil moisture reads exactly 35%. The controller threshold is set to 35%.",
    "priorLink": "Science & Measurement: comparing numbers strictly less than a threshold.",
    "predictionQuestion": "With a strict rule (moisture < 35), does the valve open when moisture equals 35%?",
    "predictionOptions": [
      { "id": "p1", "text": "No. 35 is equal to 35, not strictly less than 35." },
      { "id": "p2", "text": "Yes. The valve opens whenever moisture is 35 or higher." }
    ],
    "predictionNote": "Correct. Strict threshold rules stay OFF at exact equality and switch ON only at 34% or lower."
  },
  "understand": {
    "conceptTitle": "Strict threshold boundaries save water",
    "explanation": "Automated controllers compare a sensor reading against a threshold number. Testing the exact boundary (34 vs 35) verifies that water is not wasted after rain.",
    "everydayExample": "A school overhead tank float switches the motor OFF as soon as water reaches the top mark.",
    "keyRule": "Always test one unit below and exactly at the threshold."
  },
  "workedExample": {
    "title": "Worked Example: Checking a 35% Boundary",
    "summary": "Watch Binni compare moisture 34% against 35%.",
    "steps": [
      {
        "label": "1. Set threshold = 35 and moisture = 35",
        "detail": "Check 35 < 35. The condition is false.",
        "whyItWorks": "The valve stays OFF and uses 0 litres."
      },
      {
        "label": "2. Change moisture to 34",
        "detail": "Check 34 < 35. The condition is true.",
        "whyItWorks": "The valve turns ON for one step to restore healthy moisture."
      }
    ]
  },
  "offline": {
    "summary": "Use a graduated plastic cup and dry/damp soil cards to act out a 6-step monsoon schedule.",
    "safetyNote": "Wipe any spilled water immediately to avoid slippery classroom floors.",
    "supervision": "Independent hands-on at desk",
    "independentAlternative": "Trace the 6 steps on squared paper using numbers instead of water.",
    "checklist": [
      "Write your threshold number at the top of your sheet.",
      "Trace 6 steps with evaporation and rain cards, noting when the valve turns ON."
    ],
    "recordingPrompt": "Record one observation from your table trace:",
    "observationChips": [
      "At moisture equal to threshold, the valve stayed OFF.",
      "Adding rain kept soil healthy without opening the valve."
    ]
  },
  "teacher": {
    "materials": ["Squared paper or observation sheet", "Pencil"],
    "offlineInstructions": ["Have learners trace 34 vs 35 aloud before running the digital simulation."],
    "expectedSolutions": ["Valve ON at 34, OFF at 35 for threshold 35."],
    "misconceptions": ["Assuming <= and < behave identically at the boundary number."],
    "differentiation": ["Extension: minimise total litres used across 8 steps while keeping 0 dry-stress steps."],
    "review": "Verify the learner cites exact step moisture readings in their reflection.",
    "noDeviceOption": "Complete the 6-step moisture table manually on A4 paper."
  },
  "worksheet": [
    {
      "id": "q1",
      "step": "play",
      "type": "irrigation",
      "prompt": "Run the rainwater controller at threshold 35 and verify boundary behaviour plus zero dry-stress steps.",
      "config": {
        "defaultParams": {
          "initialMoisture": 36,
          "threshold": 35,
          "evaporationPerStep": 4,
          "rainPerStep": 2,
          "pumpGainPerStep": 10,
          "steps": 6
        },
        "targetHealthySteps": 5,
        "maxWaterLiters": 20
      },
      "hint": "Check what happens at moisture 34 compared to 35.",
      "hintLadder": {
        "guidingQuestion": "At which step does soil moisture drop strictly below 35?",
        "recall": "Evaporation reduces moisture each step while rain adds moisture.",
        "highlight": "Inspect the Pump ON/OFF column in the step log table.",
        "workedExample": "At 36 - 4 + 2 = 34, moisture drops below 35 so the valve opens once."
      }
    },
    {
      "id": "q2",
      "step": "reflect",
      "type": "reflection",
      "prompt": "Explain why testing 34 vs 35 helped confirm your controller rule.",
      "starterStems": ["At moisture 35 the valve stayed OFF because...", "At moisture 34 it turned ON because..."],
      "rubric": ["Names both boundary numbers accurately", "Links boundary behaviour to saving water"],
      "reviewRequired": true
    },
    {
      "id": "q3",
      "step": "artifact",
      "type": "artifact",
      "prompt": "Compose a 3-step Monsoon Tank Rule Card for your school eco-club.",
      "minSteps": 3,
      "suggestedSteps": [
        { "id": "s1", "label": "Measure soil moisture reading" },
        { "id": "s2", "label": "If moisture < 35, open valve for 1 step" },
        { "id": "s3", "label": "Otherwise keep valve closed to save rainwater" }
      ],
      "reviewRequired": true
    }
  ],
  "completion": {
    "objectiveTaskIds": ["q1"],
    "guidedTaskIds": ["q1"],
    "challengeTaskIds": [],
    "requiredArtifactIds": ["q2", "q3"],
    "humanReviewRequired": false,
    "assistanceRecorded": true,
    "noTimeScore": true
  }
}
```

### Step 2: Register & Validate
1. Add the mission metadata entry under Grade 5 Unit `5.2` in `content/curriculum-map.json`.
2. Import and register `'G5-U2-M4'` in `src/data/missions/registry.ts`.
3. Run:
   ```bash
   node tools/validate_configs.mjs
   npm run typecheck && npm run test && npm run build
   ```
The mission immediately appears in the Grade 5 Hub, Mission Shell, Learning Passport, Teacher Guide, A4 Print, and Offline PWA manifest with zero UI code edits.
