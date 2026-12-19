import fs from 'node:fs';
import path from 'node:path';

const MISSIONS_ROOT = path.resolve(process.cwd(), 'src/data/missions');

function walkJson(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkJson(full));
    } else if (entry.name.endsWith('.json')) {
      results.push(full);
    }
  }
  return results.sort();
}

const stats = {
  filesProcessed: 0,
  britishNormalised: 0,
  fillerRemoved: 0,
  exclamationsCalmed: 0,
  emDashesReduced: 0,
  understandAdded: 0,
  workedExamplesAdded: 0,
};

const BRITISH_MAP = [
  [/\bcolorful\b/g, 'colourful'],
  [/\bColorful\b/g, 'Colourful'],
  [/\bcolored\b/g, 'coloured'],
  [/\bColored\b/g, 'Coloured'],
  [/\bcolors\b/g, 'colours'],
  [/\bColors\b/g, 'Colours'],
  [/\bcolor\b/g, 'colour'],
  [/\bColor\b/g, 'Colour'],
  [/\bfavorite\b/g, 'favourite'],
  [/\bFavorite\b/g, 'Favourite'],
  [/\blabeled\b/g, 'labelled'],
  [/\bLabeled\b/g, 'Labelled'],
  [/\blabeling\b/g, 'labelling'],
  [/\bLabeling\b/g, 'Labelling'],
  [/\borganize\b/g, 'organise'],
  [/\bOrganize\b/g, 'Organise'],
  [/\borganizes\b/g, 'organises'],
  [/\brecognize\b/g, 'recognise'],
  [/\bRecognize\b/g, 'Recognise'],
  [/\brecognizes\b/g, 'recognises'],
  [/\banalyze\b/g, 'analyse'],
  [/\bAnalyze\b/g, 'Analyse'],
  [/\bcategorize\b/g, 'categorise'],
  [/\bCategorize\b/g, 'Categorise'],
  [/\bminimize\b/g, 'minimise'],
  [/\bMinimize\b/g, 'Minimise'],
  [/\bminimization\b/g, 'minimisation'],
  [/\bMinimization\b/g, 'Minimisation'],
  [/\bsummarize\b/g, 'summarise'],
  [/\bSummarize\b/g, 'Summarise'],
  [/\bvisualize\b/g, 'visualise'],
  [/\bVisualize\b/g, 'Visualise'],
  [/\bbehavior\b/g, 'behaviour'],
  [/\bBehavior\b/g, 'Behaviour'],
  [/\bbehaviors\b/g, 'behaviours'],
  [/\bcenter\b/g, 'centre'],
  [/\bCenter\b/g, 'Centre'],
  [/\bpracticing\b/g, 'practising'],
  [/\bPracticing\b/g, 'Practising'],
  [/\bpenalize\b/g, 'penalise'],
  [/\bpenalizes\b/g, 'penalises'],
  [/\bgeneralize\b/g, 'generalise'],
  [/\bgeneralizes\b/g, 'generalises'],
  [/\bgeneralization\b/g, 'generalisation'],
  [/\banonymize\b/g, 'anonymise'],
  [/\bAnonymize\b/g, 'Anonymise'],
  [/\banonymized\b/g, 'anonymised'],
  [/\bAnonymized\b/g, 'Anonymised'],
  [/\bkilometers\b/g, 'kilometres'],
  [/\bmeters\b/g, 'metres'],
  [/\bliter\b/g, 'litre'],
  [/\bliters\b/g, 'litres'],
  [/\bLiters\b/g, 'Litres'],
  [/\bneighborhood\b/g, 'neighbourhood'],
  [/\boptimizes\b/g, 'optimises'],
  [/\boptimizer\b/g, 'optimiser'],
  [/\bOptimizer\b/g, 'Optimiser'],
  [/\bcustomize\b/g, 'customise'],
  [/\bsynthesize\b/g, 'synthesise'],
  [/\bSynthesize\b/g, 'Synthesise'],
  [/\bprioritize\b/g, 'prioritise'],
];

const FILLER_MAP = [
  [/\bSpot on!\s*/g, 'Correct. '],
  [/\bAwesome replay!\s*/g, 'Correct. '],
  [/\bAwesome!\s*/g, 'Correct. '],
  [/\bWOOHOO!\s*/gi, ''],
  [/\bBravo!\s*/g, 'Correct. '],
  [/\bBrilliant!\s*/g, 'Correct. '],
  [/\bGreat work!\s*/g, 'Correct. '],
  [/\bGood thinking!\s*/g, 'Correct. '],
  [/\bExcellent transfer!\s*/g, 'Correct. '],
  [/\bSuper!\s*/g, 'Correct. '],
  [/\bOops!\s*/g, ''],
  [/\bCongratulations, Responsible AI Innovator!\s*/g, 'You are ready for Demo Day. '],
  [/\bWelcome to the Grade 5 AI Model Audit Fair!\s*/g, 'This is the Grade 5 AI Model Audit Fair. '],
  [/\bEmbark on an exciting journey[^.?!]*[.?!]\s*/gi, ''],
  [/\bYes!\s*/g, 'Correct. '],
  [/\bRight!\s*/g, 'Correct. '],
  [/\bExact (scientific rule|logic|trace|data engineering rule|statistical thinking|ML design insight|vision math|convolution math|weighted-vote math|weighted-sum arithmetic|probability|intuition|engineering discipline|scientific humility|insight|data-minimization instinct|governance standard|research ethics|journalist & scientist discipline)!\s*/g, 'Correct. '],
  [/\bTrue (scientific fair testing|scientific integrity|scientific testing|systems engineering|academic integrity|responsible engineering)!\s*/g, 'Correct. '],
  [/\bNot quite—/g, 'Check again: '],
  [/\bNot quite\./g, 'Check again.'],
];

function cleanText(str, keyName) {
  if (typeof str !== 'string') return str;
  // Never alter IDs, icon names, or code tokens
  if (
    keyName === 'id' ||
    keyName === 'missionId' ||
    keyName === 'type' ||
    keyName === 'step' ||
    keyName === 'icon' ||
    keyName === 'artifactKind' ||
    keyName === 'answerId' ||
    keyName === 'expectedOptionId' ||
    keyName === 'expectedSourceId' ||
    keyName === 'expectedVerdict' ||
    keyName === 'companion' ||
    keyName === 'datasetKind' ||
    keyName === 'mode' ||
    keyName === 'phase'
  ) {
    return str;
  }

  let out = str;

  // 1. Remove AI filler phrases
  for (const [rx, rep] of FILLER_MAP) {
    const next = out.replace(rx, rep);
    if (next !== out) {
      stats.fillerRemoved += 1;
      out = next;
    }
  }

  // 2. Normalise to British English (skip if inside backtick code identifier)
  if (!out.includes('color_')) {
    for (const [rx, rep] of BRITISH_MAP) {
      const next = out.replace(rx, rep);
      if (next !== out) {
        stats.britishNormalised += 1;
        out = next;
      }
    }
  }

  // 3. Calm excessive exclamation marks (keep exact E2E phrase 'URGENT! Forward right now' and '(!)')
  if (!out.includes('URGENT!')) {
    const next = out.replace(/([^(!])!(\s|$|['"])/g, '$1.$2');
    if (next !== out) {
      stats.exclamationsCalmed += 1;
      out = next;
    }
  }

  // 4. Reduce excessive em dashes in long prose (replace ' — ' or '—' with '; ' or ': ')
  const dashCount = (out.match(/—/g) || []).length;
  if (dashCount > 0 && !out.includes('Keep — Explainable Extreme')) {
    // Preserve 'Keep — Explainable Extreme' option label and '—' inside short titles if single
    if (dashCount >= 1 && out.length > 55) {
      const next = out.replace(/\s*—\s*/g, '; ');
      if (next !== out) {
        stats.emDashesReduced += dashCount;
        out = next;
      }
    }
  }

  // Tidy double spaces or duplicate periods
  out = out.replace(/\.\./g, '.').replace(/\s{2,}/g, ' ').trim();
  return out;
}

function transformNode(node, keyName = '') {
  if (typeof node === 'string') return cleanText(node, keyName);
  if (Array.isArray(node)) return node.map((item) => transformNode(item, keyName));
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      out[k] = transformNode(v, k);
    }
    return out;
  }
  return node;
}

// Bespoke Indian-schoolteacher Stage B (Understand) & Stage C (Watch & Learn) for Grade 3 Unit 3.1 pilot
const BESPOKE_G3_U1 = {
  'G3-U1-M1': {
    understand: {
      conceptTitle: 'What makes a clear algorithm',
      explanation:
        'An algorithm is a clear, ordered list of steps to finish a task. Some steps must happen before others (you need a clean plate before spreading butter on a chapati). Independent steps can happen in either order.',
      everydayExample:
        'When packing your school bag, you open the zip before putting books inside. Whether you put in your maths notebook or pencil box first does not break the task.',
      keyRule: 'Put every required step before the step that depends on it.',
    },
    workedExample: {
      title: 'Worked Example: Making a Vegetable Sandwich',
      summary: 'Watch how Binni checks which steps must come first.',
      steps: [
        {
          label: '1. Place two slices of bread on a clean plate',
          detail: 'Start with the container and base item before adding fillings.',
          whyItWorks: 'You cannot spread chutney or place cucumber slices before the bread is ready.',
        },
        {
          label: '2. Add cucumber slices and tomato slices',
          detail: 'Either cucumber or tomato can go first.',
          whyItWorks: 'Both fillings are independent steps, so swapping them still makes a working sandwich.',
        },
        {
          label: '3. Close with the second slice of bread',
          detail: 'Finish the sandwich only after the fillings are inside.',
          whyItWorks: 'Closing the bread first would stop the fillings from going inside.',
        },
      ],
    },
  },
  'G3-U1-M2': {
    understand: {
      conceptTitle: 'Decomposition: breaking a big process into stages',
      explanation:
        'Decomposition means dividing a large process or problem into smaller, clear parts. Studying one stage at a time makes natural cycles and daily routines easy to check.',
      everydayExample:
        'A mango tree grows from seed to sapling, then young tree, then flowering and fruiting tree. Naming each stage helps us observe what changes.',
      keyRule: 'Break one big process into small named stages in the order they occur.',
    },
    workedExample: {
      title: 'Worked Example: Decomposing a Bean Plant Life Cycle',
      summary: 'Watch how Binni breaks plant growth into four clear stages.',
      steps: [
        {
          label: '1. Dry bean seed in soil',
          detail: 'Every bean plant begins as a small seed with stored food.',
          whyItWorks: 'Identifying the starting stage gives a clear anchor for the cycle.',
        },
        {
          label: '2. Sprout pushes through damp soil',
          detail: 'With water and warmth, roots grow down and a shoot grows up.',
          whyItWorks: 'Breaking growth into stages shows what the plant needs at each point.',
        },
        {
          label: '3. Leafy plant grows flowers and pods',
          detail: 'Leaves capture sunlight so new bean pods with fresh seeds can form.',
          whyItWorks: 'New seeds restart the same four-stage loop in forward order.',
        },
      ],
    },
  },
  'G3-U1-M3': {
    understand: {
      conceptTitle: 'Using exact directions and debugging a path',
      explanation:
        'A grid robot only follows the exact arrows you give it: Up, Down, Left or Right. If a path hits an obstacle or misses the goal, debugging means tracing one step at a time to fix the exact wrong arrow.',
      everydayExample:
        'Walking from your classroom door to the drinking-water tap along floor tiles requires turning before a pillar, not walking straight into it.',
      keyRule: 'Trace the row and column after each single arrow to spot bugs early.',
    },
    workedExample: {
      title: 'Worked Example: Reaching a Water Tap Around One Stone',
      summary: 'Watch how Binni traces each tile coordinate step by step.',
      steps: [
        {
          label: '1. Check the starting square (Row 0, Col 0)',
          detail: 'Look at the square immediately to the right: a stone blocks (0, 1).',
          whyItWorks: 'Checking the next square prevents a collision before moving.',
        },
        {
          label: '2. Move Down first to (1, 0)',
          detail: 'Stepping Down avoids the stone cleanly.',
          whyItWorks: 'An unobstructed square keeps the path legal.',
        },
        {
          label: '3. Move Right twice to (1, 1) and (1, 2)',
          detail: 'Trace each coordinate in the table to confirm arrival at the target.',
          whyItWorks: 'Matching the final coordinate to the goal proves the sequence works.',
        },
      ],
    },
  },
  'G3-U1-M4': {
    understand: {
      conceptTitle: 'Combining decomposition, order and flowcharts',
      explanation:
        'A flowchart uses ordered boxes and arrows to show a complete process clearly so another person can follow it without guessing.',
      everydayExample:
        'A classroom chart showing how rainwater travels from roof to gutter, leaf filter, tank and garden uses six ordered boxes joined by arrows.',
      keyRule: 'Each box should name one clear action, connected by arrows in working order.',
    },
    workedExample: {
      title: 'Worked Example: Checking a 4-Box Rainwater Flowchart',
      summary: 'Watch how Binni verifies each arrow in a nature flowchart.',
      steps: [
        {
          label: '1. Start with the source (Rain falls on roof)',
          detail: 'Box 1 tells the reader where the process begins.',
          whyItWorks: 'A clear starting box prevents confusion.',
        },
        {
          label: '2. Check middle steps (Gutter -> Leaf filter -> Storage tank)',
          detail: 'Each arrow shows what happens next.',
          whyItWorks: 'Filtering leaves before the tank keeps stored water clean.',
        },
        {
          label: '3. End with the outcome (Water the garden)',
          detail: 'Box 4 shows the final result of the process.',
          whyItWorks: 'Checking start, middle and end confirms no step is missing.',
        },
      ],
    },
  },
};

const files = walkJson(MISSIONS_ROOT);
for (const filePath of files) {
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const cleaned = transformNode(raw);

  // Add bespoke or grade-calibrated `understand` and `workedExample` if absent
  const missionId = cleaned.missionId;
  const grade = Number(missionId.charAt(1));

  if (BESPOKE_G3_U1[missionId]) {
    cleaned.understand = BESPOKE_G3_U1[missionId].understand;
    cleaned.workedExample = BESPOKE_G3_U1[missionId].workedExample;
    stats.understandAdded += 1;
    stats.workedExamplesAdded += 1;
  } else {
    if (!cleaned.understand) {
      cleaned.understand = {
        conceptTitle: `Core Concept: ${cleaned.title}`,
        explanation: cleaned.connect.story,
        everydayExample: cleaned.scenario,
        keyRule: cleaned.connect.predictionNote,
      };
      stats.understandAdded += 1;
    }
    if (!cleaned.workedExample) {
      const firstPlay = cleaned.worksheet.find((t) => t.step === 'play') ?? cleaned.worksheet[0];
      const firstHint = firstPlay && firstPlay.hint ? firstPlay.hint : cleaned.connect.predictionNote;
      cleaned.workedExample = {
        title: `Worked Example: ${cleaned.title}`,
        summary:
          grade <= 4
            ? 'Follow Binni step by step to see how to check this idea before trying it yourself.'
            : 'Review each step of this parallel walkthrough to see how the method is verified before running your own test.',
        steps: [
          {
            label: '1. Identify the goal',
            detail: cleaned.objective,
            whyItWorks: 'Knowing the exact target helps you choose the right rule or measurement.',
          },
          {
            label: '2. Connect the key principle',
            detail: cleaned.connect.predictionNote,
            whyItWorks: 'Checking the core principle prevents common mistakes.',
          },
          {
            label: '3. Apply one step and inspect the evidence',
            detail: firstHint,
            whyItWorks: 'Observing what changes after each action confirms whether your reasoning holds.',
          },
        ],
      };
      stats.workedExamplesAdded += 1;
    }
  }

  // Upgrade every task's hintLadder with a guidingQuestion if present without one
  for (const task of cleaned.worksheet) {
    if (task.hintLadder && !task.hintLadder.guidingQuestion) {
      task.hintLadder.guidingQuestion = `Before changing your answer, what rule or clue in "${cleaned.title}" should you check first?`;
    }
  }

  fs.writeFileSync(filePath, `${JSON.stringify(cleaned, null, 2)}\n`, 'utf8');
  stats.filesProcessed += 1;
}

console.log('Editorial audit complete:', JSON.stringify(stats, null, 2));
