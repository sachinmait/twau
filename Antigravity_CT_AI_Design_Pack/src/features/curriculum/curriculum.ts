import rawCurriculum from '@content/curriculum-map.json';
import grade3Art from '@/assets/worlds/grade-3-world.svg';
import grade4Art from '@/assets/worlds/grade-4-world.svg';
import grade5Art from '@/assets/worlds/grade-5-world.svg';
import grade6Art from '@/assets/worlds/grade-6-world.svg';
import type {
  CurriculumManifest,
  EngineId,
  GradeNumber,
  GradeSpec,
  MissionContext,
  MissionSpec,
  UnitSpec,
} from './types';

export const curriculum: CurriculumManifest = rawCurriculum as CurriculumManifest;

export interface GradeWorldMeta {
  grade: GradeNumber;
  ageBand: string;
  tagline: string;
  coverSrc: string;
  coverAlt: string;
  landmarks: string[];
  ratioLabel: string;
}

export const GRADE_WORLD_META: Record<GradeNumber, GradeWorldMeta> = {
  3: {
    grade: 3,
    ageBand: 'Ages 8–9',
    tagline: 'Patterns, everyday algorithms, nature cycles, sensors, and digital kindness.',
    coverSrc: grade3Art,
    coverAlt:
      'Illustrated school garden with stepping-stone arrow grid, terracotta sapling pot, butterfly, leaves, and monsoon cloud.',
    landmarks: ['Garden Trail', 'Sorting Workshop', 'Sensor Studio', 'Kindness Pavilion'],
    ratioLabel: '80% hands-on offline · 20% digital',
  },
  4: {
    grade: 4,
    ageBand: 'Ages 9–10',
    tagline: 'Repeat loops, If-Then-Else rules, binary codes, pixel postcards, and spotting fakes.',
    coverSrc: grade4Art,
    coverAlt:
      'Illustrated courtyard with geometric rangoli, traffic crossing signal, 4-by-4 pixel mosaic lantern, and loop block tile.',
    landmarks: ['Code Crossing', 'Pixel Studio', 'Rule & Example Lab', 'Detective Gallery'],
    ratioLabel: '80% hands-on offline · 20% digital',
  },
  5: {
    grade: 5,
    ageBand: 'Ages 10–11',
    tagline: 'System simulations, messy school audits, real browser-local classifiers, and fairness.',
    coverSrc: grade5Art,
    coverAlt:
      'Illustrated science station with bar chart board, drip-irrigation tank and potted plant, moisture dial, and fruit specimen tray.',
    landmarks: ['Water & Ecosystem Lab', 'Data Audit Desk', 'Local Classifier Lab', 'Fairness Studio'],
    ratioLabel: '50% hands-on offline · 50% digital',
  },
  6: {
    grade: 6,
    ageBand: 'Ages 11–12',
    tagline: 'Edge filters, toy neural layers, next-word probability, fact-checking, ethics, and capstone.',
    coverSrc: grade6Art,
    coverAlt:
      'Illustrated rooftop observatory with neural network layers diagram, ethical balance scale, pixel magnifying lens, and checklist shield.',
    landmarks: ['Vision & Layers Lab', 'Critical Literacy Desk', 'AI Ethics Forum', 'Community Capstone'],
    ratioLabel: '50% hands-on offline · 50% digital',
  },
};

export const ENGINE_LABELS: Record<EngineId, string> = {
  sequence: 'Sequence & Flowchart Lab',
  grid: 'Grid Navigator',
  'sort-pattern': 'Sort & Pattern Studio',
  tree: 'Yes/No Decision Tree Builder',
  ipo: 'Input → Process → Output Mapper',
  blocks: 'Visual Logic Blocks',
  privacy: 'Digital Safety & Routine Lab',
  traffic: 'Traffic Signal Simulator',
  binary: 'Binary & Pixel Studio',
  chart: 'Data Table & Chart Workbench',
  'rule-vs-example': 'Rules vs. Examples Lab',
  classifier: 'Local Classifier Workbench',
  'media-check': 'Stop-Look-Ask Media Lab',
  ecosystem: 'Coordinate Ecosystem Lab',
  irrigation: 'Moisture & Threshold Simulator',
  'data-clean': 'Data Cleaning Workbench',
  fairness: 'Bias & Fairness Lab',
  'pixels-edges': 'Pixel Matrix & Edge Filter',
  neural: 'Weighted Neural Layer Explorer',
  'text-predict': 'Next-Word Frequency Explorer',
  'fact-check': 'Evidence & Source Checker',
  'prompt-ethics': 'Prompt & Attribution Studio',
  ethics: 'Data Trail & Human Review Lab',
  project: 'Guided Artifact & Capstone Studio',
};

const SAFE_UNIT_ID_RE = /^[3-6]\.[1-4]$/;
const SAFE_MISSION_ID_RE = /^G[3-6]-U[1-4]-M[1-5]$/;

export function parseGradeParam(raw: string | undefined): GradeNumber | null {
  if (!raw || !/^[3-6]$/.test(raw)) return null;
  return Number(raw) as GradeNumber;
}

export function getGrade(gradeNum: GradeNumber): GradeSpec {
  const found = curriculum.grades.find((g) => g.grade === gradeNum);
  if (!found) {
    throw new Error(`Unknown grade ${gradeNum}`);
  }
  return found;
}

export function getUnit(gradeNum: GradeNumber, unitId: string | undefined): UnitSpec | null {
  if (!unitId || !SAFE_UNIT_ID_RE.test(unitId)) return null;
  const grade = getGrade(gradeNum);
  return grade.units.find((u) => u.id === unitId) ?? null;
}

export function getAllMissions(): MissionContext[] {
  const list: MissionContext[] = [];
  for (const grade of curriculum.grades) {
    for (const unit of grade.units) {
      unit.missions.forEach((mission, indexInUnit) => {
        list.push({
          grade,
          unit,
          mission,
          indexInUnit,
          previousMissionId: null,
          nextMissionId: null,
        });
      });
    }
  }
  for (let i = 0; i < list.length; i += 1) {
    const current = list[i];
    if (!current) continue;
    const prev = list[i - 1];
    const next = list[i + 1];
    current.previousMissionId = prev && prev.grade.grade === current.grade.grade ? prev.mission.id : null;
    current.nextMissionId = next && next.grade.grade === current.grade.grade ? next.mission.id : null;
  }
  return list;
}

const missionIndex = new Map<string, MissionContext>(
  getAllMissions().map((ctx) => [ctx.mission.id, ctx]),
);

export function getMissionById(missionId: string | undefined): MissionContext | null {
  if (!missionId || !SAFE_MISSION_ID_RE.test(missionId)) return null;
  return missionIndex.get(missionId) ?? null;
}

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;
  if (hours === 0) return `${rem} min`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h ${rem}m`;
}

export function getMissionCount(): number {
  return missionIndex.size;
}

export function getUnitCount(): number {
  return curriculum.grades.reduce((acc, g) => acc + g.units.length, 0);
}

/**
 * Deterministic local rotation for the Home "Spotlight to preview" card
 * (no randomness, no streaks, no network).
 */
export function getDeterministicSpotlightMission(seedIndex = 0): MissionSpec {
  const all = getAllMissions();
  const safeIdx = Math.abs(seedIndex) % all.length;
  const chosen = all[safeIdx];
  if (!chosen) {
    throw new Error('Curriculum contains no missions');
  }
  return chosen.mission;
}
