import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const curriculum = JSON.parse(
  fs.readFileSync(path.join(root, 'content', 'curriculum-map.json'), 'utf8'),
);

function walk(dir, extFilter) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, extFilter));
    else if (!extFilter || extFilter(entry.name)) out.push(full);
  }
  return out;
}

const missionFiles = walk(path.join(root, 'src', 'data', 'missions'), (n) => n.endsWith('.json')).sort();
const missionById = new Map();
for (const file of missionFiles) {
  const cfg = JSON.parse(fs.readFileSync(file, 'utf8'));
  missionById.set(cfg.missionId, { file: path.relative(root, file), cfg });
}

const findings = [];
const pushFinding = (severity, category, location, message) => {
  findings.push({ severity, category, location, message });
};

// 1. Curriculum & completeness audit across all 59 missions
const seenScenarios = new Map();
const seenExplanations = new Map();
const gradeWordStats = { 3: [], 4: [], 5: [], 6: [] };

const US_SPELLING_RE =
  /\b(color|colors|colored|coloring|favorite|favorites|labeled|labeling|organize|organizes|organized|organizing|recognize|recognizes|recognized|recognizing|analyze|analyzes|analyzed|analyzing|minimize|minimizes|minimized|minimizing|summarize|summarizes|summarized|summarizing|visualize|visualizes|visualized|visualizing|behavior|behaviors|center|centers|centered|penalize|penalizes|penalized|generalize|generalizes|anonymize|anonymized|synthesize|synthesized|neighbor|neighbors|neighborhood|liter|liters|meter|meters|categorize|categorized|categorizing|customize|customized|characterize|characterized|emphasize|emphasized|modeling|traveled|traveling)\b/gi;

const FILLER_RE =
  /\b(awesome|brilliant|spot on|great job|good job|amazing|fantastic|congratulations|embark|fascinating|dive into|oops|superstar|rockstar|woohoo|hooray|yay|magical|exciting journey)\b/gi;

const PLACEHOLDER_RE = /\b(TODO|TBD|FIXME|lorem ipsum|coming soon|placeholder)\b/gi;

function collectStrings(obj, trail = '', out = []) {
  if (typeof obj === 'string') {
    out.push({ trail, value: obj });
  } else if (Array.isArray(obj)) {
    obj.forEach((v, i) => collectStrings(v, `${trail}[${i}]`, out));
  } else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      // Skip IDs, icons, and engine type keys
      if (['id', 'missionId', 'icon', 'type', 'step', 'answerId', 'correctOptionId', 'engine'].includes(k)) {
        continue;
      }
      collectStrings(v, trail ? `${trail}.${k}` : k, out);
    }
  }
  return out;
}

function avgWordsPerSentence(text) {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length === 0) return 0;
  const totalWords = sentences.reduce((acc, s) => acc + s.split(/\s+/).filter(Boolean).length, 0);
  return totalWords / sentences.length;
}

for (const g of curriculum.grades) {
  for (const u of g.units) {
    for (const m of u.missions) {
      const entry = missionById.get(m.id);
      if (!entry) {
        pushFinding('Critical', 'Curriculum', m.id, 'Mission config JSON missing completely');
        continue;
      }
      const { file, cfg } = entry;

      // Structural completeness
      if (!cfg.understand?.explanation || cfg.understand.explanation.length < 30) {
        pushFinding('Major', 'Pedagogy', file, 'Missing or superficial Stage B understand.explanation');
      }
      if (!cfg.workedExample?.steps || cfg.workedExample.steps.length < 2) {
        pushFinding('Major', 'Pedagogy', file, 'Stage C workedExample has fewer than 2 steps');
      }
      if (!Array.isArray(cfg.worksheet) || cfg.worksheet.length < 3) {
        pushFinding('Major', 'Worksheet', file, 'Worksheet has fewer than 3 interactive tasks');
      }
      if (!cfg.offline?.checklist || cfg.offline.checklist.length < 2) {
        pushFinding('Major', 'Offline', file, 'Offline activity checklist missing or too brief');
      }
      if (!cfg.teacher?.expectedSolutions?.length || !cfg.teacher?.misconceptions?.length) {
        pushFinding('Major', 'Teacher', file, 'Teacher guide missing expectedSolutions or misconceptions');
      }

      // Duplicate scenario or concept explanation check
      const scenKey = (cfg.scenario || '').trim().toLowerCase();
      if (seenScenarios.has(scenKey)) {
        pushFinding('Minor', 'Duplication', file, `Duplicate scenario with ${seenScenarios.get(scenKey)}`);
      } else {
        seenScenarios.set(scenKey, m.id);
      }

      const expKey = (cfg.understand?.explanation || '').trim().toLowerCase();
      if (seenExplanations.has(expKey)) {
        pushFinding('Major', 'Duplication', file, `Duplicate understand.explanation with ${seenExplanations.get(expKey)}`);
      } else {
        seenExplanations.set(expKey, m.id);
      }

      // Sentence length tracking by grade
      const sampleText = `${cfg.scenario ?? ''} ${cfg.understand?.explanation ?? ''} ${cfg.understand?.everydayExample ?? ''}`;
      gradeWordStats[g.grade].push(avgWordsPerSentence(sampleText));

      // Scan all strings inside mission config
      const strs = collectStrings(cfg);
      let exclamations = 0;
      let emDashes = 0;
      for (const { trail, value } of strs) {
        const usMatches = value.match(US_SPELLING_RE);
        if (usMatches) {
          pushFinding(
            'Minor',
            'BritishEnglish',
            `${file}:${trail}`,
            `US spelling(s): ${Array.from(new Set(usMatches)).join(', ')} in "${value.slice(0, 90)}"`,
          );
        }
        const fillerMatches = value.match(FILLER_RE);
        if (fillerMatches) {
          // Ignore explicit pedagogical discussion about "magical" when warning against magical thinking
          const filtered = fillerMatches.filter(
            (w) => !(w.toLowerCase() === 'magical' && /not magical|without specifying|magically mixes/i.test(value)),
          );
          if (filtered.length > 0) {
            pushFinding(
              'Minor',
              'EditorialFiller',
              `${file}:${trail}`,
              `Filler word(s): ${Array.from(new Set(filtered)).join(', ')} in "${value.slice(0, 90)}"`,
            );
          }
        }
        if (PLACEHOLDER_RE.test(value)) {
          pushFinding('Critical', 'Placeholder', `${file}:${trail}`, `Placeholder text found: "${value.slice(0, 90)}"`);
        }
        PLACEHOLDER_RE.lastIndex = 0;

        const excl = (value.match(/!/g) || []).length;
        exclamations += excl;
        const em = (value.match(/—/g) || []).length;
        emDashes += em;
      }
      if (exclamations > 2) {
        pushFinding('Minor', 'EditorialTone', file, `${exclamations} exclamation marks in mission config`);
      }
      if (emDashes > 4) {
        pushFinding('Minor', 'EditorialTone', file, `${emDashes} em dashes in mission config`);
      }
    }
  }
}

// 2. Scan src/ TypeScript/TSX learner-facing strings for US spellings, filler, or placeholders
const srcFiles = walk(path.join(root, 'src'), (n) => /\.(ts|tsx)$/.test(n) && !n.includes('.test.'));
for (const file of srcFiles) {
  const rel = path.relative(root, file);
  const text = fs.readFileSync(file, 'utf8');
  // Check visible JSX/string literals only heuristically (skip CSS/identifier names like color, center, label)
  const lines = text.split('\n');
  lines.forEach((line, idx) => {
    // Skip imports, style props, CSS vars, SVG attributes
    if (/^\s*(import |export |const |let |type |interface |\/\/|\*)/.test(line)) return;
    if (/style=|className=|fill=|stroke=|background|borderColor|textAlign/.test(line)) return;
    const filler = line.match(FILLER_RE);
    if (filler && !/not magical|test/i.test(line)) {
      pushFinding('Minor', 'UIFiller', `${rel}:${idx + 1}`, `UI filler "${filler.join(', ')}" -> ${line.trim().slice(0, 90)}`);
    }
    const usOnly = line.match(/\b(favorite|favorites|organize|organized|recognize|recognized|analyze|analyzed|minimize|minimized|summarize|summarized|visualize|visualized|behavior|behaviors|penalize|penalized|generalize|anonymize|neighbor|neighborhood|categorize|emphasize|labeled|labeling)\b/gi);
    if (usOnly) {
      pushFinding('Minor', 'UIBritishEnglish', `${rel}:${idx + 1}`, `UI US spelling "${usOnly.join(', ')}" -> ${line.trim().slice(0, 90)}`);
    }
  });
}

// 3. Production dist/ static-only, external URL & secrets audit
const distFiles = walk(path.join(root, 'dist'));
const suspiciousExternalUrls = [];
const secretPatterns = /\b(AIza[0-9A-Za-z_-]{35}|sk-[a-zA-Z0-9]{20,}|ghp_[a-zA-Z0-9]{20,}|FIREBASE_API_KEY|OPENAI_API_KEY)\b/g;
const urlRe = /https?:\/\/[^\s"'`<>\\)]+/g;
const allowedXmlNs = [
  'http://www.w3.org/',
  'https://www.w3.org/',
  'http://ns.adobe.com/',
  'https://reactjs.org/',
  'https://react.dev/',
];

let totalDistBytes = 0;
const jsSizes = [];
for (const file of distFiles) {
  const stat = fs.statSync(file);
  totalDistBytes += stat.size;
  const rel = path.relative(root, file);
  if (file.endsWith('.js') || file.endsWith('.css') || file.endsWith('.html')) {
    if (file.endsWith('.js')) jsSizes.push({ rel, bytes: stat.size });
    const content = fs.readFileSync(file, 'utf8');
    const urls = content.match(urlRe) || [];
    for (const u of urls) {
      if (!allowedXmlNs.some((prefix) => u.startsWith(prefix))) {
        suspiciousExternalUrls.push({ file: rel, url: u });
      }
    }
    const secrets = content.match(secretPatterns);
    if (secrets) {
      pushFinding('Critical', 'Security', rel, `Potential secret token in bundle: ${secrets.join(', ')}`);
    }
  }
}

console.log('=== PHASE 8 INDEPENDENT AUDIT SUMMARY ===');
console.log(`Missions audited: ${missionById.size} / 59`);
for (const g of [3, 4, 5, 6]) {
  const arr = gradeWordStats[g];
  const mean = arr.reduce((a, b) => a + b, 0) / (arr.length || 1);
  console.log(`Grade ${g} mean sentence length (scenario + understand): ${mean.toFixed(1)} words/sentence`);
}
console.log(`Total dist/ size: ${(totalDistBytes / 1024).toFixed(1)} KiB across ${distFiles.length} files`);
console.log('External URLs in dist/ (excluding W3C/React doc strings):', suspiciousExternalUrls.length);
if (suspiciousExternalUrls.length > 0) {
  console.log(suspiciousExternalUrls.slice(0, 20));
}

const bySev = { Critical: [], Major: [], Minor: [] };
for (const f of findings) {
  (bySev[f.severity] ?? bySev.Minor).push(f);
}
console.log(`Findings -> Critical: ${bySev.Critical.length}, Major: ${bySev.Major.length}, Minor: ${bySev.Minor.length}`);
for (const sev of ['Critical', 'Major', 'Minor']) {
  if (bySev[sev].length > 0) {
    console.log(`\n--- ${sev} (${bySev[sev].length}) ---`);
    bySev[sev].slice(0, 60).forEach((f) => {
      console.log(`[${f.category}] ${f.location}: ${f.message}`);
    });
  }
}
