import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith('.json')) out.push(full);
  }
  return out;
}

const REPLACEMENTS = [
  [/\bEmphasize\b/g, 'Emphasise'],
  [/\bemphasize\b/g, 'emphasise'],
  [/\bNeighborhood\b/g, 'Neighbourhood'],
  [/\bneighborhood\b/g, 'neighbourhood'],
  [/\bNeighbors\b/g, 'Neighbours'],
  [/\bneighbors\b/g, 'neighbours'],
  [/\bNeighbor\b/g, 'Neighbour'],
  [/\bneighbor\b/g, 'neighbour'],
  [/\bModeling\b/g, 'Modelling'],
  [/\bmodeling\b/g, 'modelling'],
  [/\bRecognizing\b/g, 'Recognising'],
  [/\brecognizing\b/g, 'recognising'],
  [/\bRecognizes\b/g, 'Recognises'],
  [/\brecognizes\b/g, 'recognises'],
  [/\bOrganizing\b/g, 'Organising'],
  [/\borganizing\b/g, 'organising'],
  [/\bBrilliant debugging\./g, 'Correct debugging.'],
  [/\bCongratulations on reaching the end of Grade 3\./g, 'You have reached the final project of Grade 3.'],
];

function transformStrings(node) {
  if (typeof node === 'string') {
    let s = node;
    for (const [re, rep] of REPLACEMENTS) {
      s = s.replace(re, rep);
    }
    return s;
  }
  if (Array.isArray(node)) return node.map(transformStrings);
  if (node && typeof node === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      if (['id', 'missionId', 'icon', 'type', 'step', 'answerId', 'correctOptionId', 'engine'].includes(k)) {
        out[k] = v;
      } else {
        out[k] = transformStrings(v);
      }
    }
    return out;
  }
  return node;
}

let touched = 0;
for (const file of walk(path.join(root, 'src', 'data', 'missions'))) {
  const before = fs.readFileSync(file, 'utf8');
  const parsed = JSON.parse(before);
  const after = `${JSON.stringify(transformStrings(parsed), null, 2)}\n`;
  if (after !== before) {
    fs.writeFileSync(file, after, 'utf8');
    touched += 1;
  }
}
console.log(`Phase 8 editorial cleanup applied cleanly to ${touched} mission JSON files.`);
