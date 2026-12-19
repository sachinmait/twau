#!/usr/bin/env node
/**
 * Build-time JSON Schema validation for CT Quest canonical curriculum map
 * and mission lesson configuration files. Zero network calls.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, relPath), 'utf8'));
}

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);

const curriculumSchema = readJson('schemas/curriculum.schema.json');
const curriculumData = readJson('content/curriculum-map.json');
const validateCurriculum = ajv.compile(curriculumSchema);

if (!validateCurriculum(curriculumData)) {
  console.error('Curriculum schema validation failed:', validateCurriculum.errors);
  process.exit(1);
}

const missionSchema = readJson('schemas/mission-config.schema.json');
const validateMission = ajv.compile(missionSchema);

const sampleMission = readJson('content/mission-example.json');
if (!validateMission(sampleMission)) {
  console.error('Sample mission schema validation failed:', validateMission.errors);
  process.exit(1);
}

// Validate any mission configs present under src/data/missions (populated in Phases 2–5)
const missionsDir = path.join(ROOT, 'src', 'data', 'missions');
let missionConfigCount = 0;
if (fs.existsSync(missionsDir)) {
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(full);
      } else if (entry.isFile() && entry.name.endsWith('.json')) {
        const cfg = JSON.parse(fs.readFileSync(full, 'utf8'));
        if (!validateMission(cfg)) {
          console.error(`Mission config invalid (${path.relative(ROOT, full)}):`, validateMission.errors);
          process.exit(1);
        }
        missionConfigCount += 1;
      }
    }
  };
  walk(missionsDir);
}

console.log(
  `PASS: Ajv Draft 2020-12 schema check passed (curriculum-map.json, mission-example.json, ${missionConfigCount} src mission configs).`,
);
