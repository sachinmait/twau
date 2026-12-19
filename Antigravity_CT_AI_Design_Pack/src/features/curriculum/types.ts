export type GradeNumber = 3 | 4 | 5 | 6;

export type EngineId =
  | 'sequence'
  | 'grid'
  | 'sort-pattern'
  | 'tree'
  | 'ipo'
  | 'blocks'
  | 'privacy'
  | 'traffic'
  | 'binary'
  | 'chart'
  | 'rule-vs-example'
  | 'classifier'
  | 'media-check'
  | 'ecosystem'
  | 'irrigation'
  | 'data-clean'
  | 'fairness'
  | 'pixels-edges'
  | 'neural'
  | 'text-predict'
  | 'fact-check'
  | 'prompt-ethics'
  | 'ethics'
  | 'project';

export type CompletionMode = 'objective-check-plus-artifact';

export interface MissionSpec {
  id: string;
  weeks: [number, number];
  title: string;
  engine: EngineId;
  digitalActivity: string;
  offlineTask: string;
  interactiveWorksheet: string;
  evidence: string;
  objective: string;
  teacherReviewRequired: boolean;
  completionMode: CompletionMode;
  pluggedMinutes: number;
  unpluggedMinutes: number;
  totalMinutes: number;
}

export interface UnitSpec {
  id: string;
  term: 1 | 2;
  hours: number;
  weeks: [number, number];
  pluggedMinutes: number;
  unpluggedMinutes: number;
  title: string;
  integration: string;
  objective: string;
  artifact: string;
  missions: MissionSpec[];
}

export interface GradeSpec {
  grade: GradeNumber;
  annualHours: 50 | 75;
  weeks: 32;
  pluggedRatio: 0.2 | 0.5;
  world: string;
  units: UnitSpec[];
}

export interface CurriculumManifest {
  schemaVersion: 1;
  curriculumVersion: string;
  source: string;
  notes: string;
  grades: GradeSpec[];
}

export interface MissionContext {
  grade: GradeSpec;
  unit: UnitSpec;
  mission: MissionSpec;
  indexInUnit: number;
  previousMissionId: string | null;
  nextMissionId: string | null;
}

export type MissionStatus =
  | 'not-started'
  | 'in-progress'
  | 'digital-complete'
  | 'artifact-pending'
  | 'reviewed';

export interface MissionProgress {
  status: MissionStatus;
  stars: 0 | 1 | 2 | 3;
  assisted: boolean;
  checks: Record<string, boolean>;
  updatedAt?: string;
}
