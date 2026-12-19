import type { TaskAttemptRecord } from '@/features/adaptive/adaptiveEngine';
import type { CompanionId } from '@/features/companions/companions';
import { curriculum } from '@/features/curriculum/curriculum';
import type { MissionProgress, MissionStatus } from '@/features/curriculum/types';
import type {
  FlowchartTemplateOption,
  MissionLessonConfig,
  MissionStepId,
} from '@/features/worksheets/types';

export const STORAGE_KEY = 'ct-quest-state-v1';
export const CURRENT_SCHEMA_VERSION = 1;

export type FontScale = 'normal' | 'large' | 'xlarge';
export type ContrastMode = 'standard' | 'high';
export type WorksheetMode = 'guided' | 'independent';
export type TaskCheckStatus = 'draft' | 'checked' | 'needs-revision' | 'review-pending';

export interface TaskCheckRecord {
  passed: boolean;
  assisted: boolean;
  feedback: string;
  status: TaskCheckStatus;
}

export interface ReflectionAnswer {
  selectedStem: string;
  text: string;
  teacherObserved: boolean;
}

export interface ArtifactAnswer {
  title: string;
  steps: FlowchartTemplateOption[];
}

export interface MissionDraft {
  missionId: string;
  activeStep: MissionStepId;
  mode: WorksheetMode;
  connectPredictionId: string | null;
  offlineChecklist: boolean[];
  offlineObservation: string;
  offlineCompleted: boolean;
  answers: Record<string, unknown>;
  checks: Record<string, TaskCheckRecord>;
  replayActive: Record<string, boolean>;
  replaySolvedIndependent: Record<string, boolean>;
  attemptMetrics?: Record<string, TaskAttemptRecord>;
  watchedExample?: boolean;
  teacherReviewed: boolean;
  updatedAt: string;
}

export interface UserPreferences {
  companionId: CompanionId;
  fontScale: FontScale;
  contrastMode: ContrastMode;
  reducedMotion: boolean;
  audioEnabled: boolean;
}

export interface ProgressEnvelope {
  schemaVersion: number;
  curriculumVersion: string;
  profileId: string;
  alias: string;
  guestMode: boolean;
  lastVisitedRoute: string | null;
  preferences: UserPreferences;
  progress: Record<string, MissionProgress>;
  drafts: Record<string, MissionDraft>;
}

export type StorageStatus = 'ready' | 'guest-only' | 'unavailable' | 'recovered-corrupt';

function createLocalProfileId(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = (Date.now() + i * 37) % 256;
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `local-${hex}`;
}

export function createEmptyDraft(config: MissionLessonConfig): MissionDraft {
  return {
    missionId: config.missionId,
    activeStep: 'connect',
    mode: 'guided',
    connectPredictionId: null,
    offlineChecklist: config.offline.checklist.map(() => false),
    offlineObservation: '',
    offlineCompleted: false,
    answers: {},
    checks: {},
    replayActive: {},
    replaySolvedIndependent: {},
    attemptMetrics: {},
    watchedExample: false,
    teacherReviewed: false,
    updatedAt: new Date().toISOString(),
  };
}

export function computeMissionProgress(
  draft: MissionDraft,
  config: MissionLessonConfig,
): MissionProgress {
  const objectiveChecks: Record<string, boolean> = {};
  for (const taskId of config.completion.objectiveTaskIds) {
    objectiveChecks[taskId] = Boolean(draft.checks[taskId]?.passed);
  }

  const guidedPassed =
    config.completion.guidedTaskIds.length > 0 &&
    config.completion.guidedTaskIds.every((id) => Boolean(draft.checks[id]?.passed));

  const challengePassed =
    config.completion.challengeTaskIds.length > 0 &&
    config.completion.challengeTaskIds.every((id) => Boolean(draft.checks[id]?.passed));

  const allObjectivePassed = config.completion.objectiveTaskIds.every((id) =>
    Boolean(draft.checks[id]?.passed),
  );

  const artifactsSubmitted = config.completion.requiredArtifactIds.every((id) => {
    const rec = draft.checks[id];
    return rec && (rec.status === 'review-pending' || rec.status === 'checked');
  });

  const anyChallengeAssisted = config.completion.challengeTaskIds.some((id) => {
    const rec = draft.checks[id];
    const replayedClean = Boolean(draft.replaySolvedIndependent[id]);
    return Boolean(rec?.assisted) && !replayedClean;
  });

  const anyGuidedAssisted = config.completion.guidedTaskIds.some((id) =>
    Boolean(draft.checks[id]?.assisted),
  );

  const hasAnyWork =
    Boolean(draft.connectPredictionId) ||
    draft.offlineCompleted ||
    draft.offlineObservation.trim().length > 0 ||
    Object.keys(draft.answers).length > 0 ||
    Object.keys(draft.checks).length > 0;

  let status: MissionStatus = 'not-started';
  if (draft.teacherReviewed && allObjectivePassed && artifactsSubmitted) {
    status = 'reviewed';
  } else if (allObjectivePassed && artifactsSubmitted) {
    status = 'artifact-pending';
  } else if (allObjectivePassed) {
    status = 'digital-complete';
  } else if (hasAnyWork) {
    status = 'in-progress';
  }

  let stars: 0 | 1 | 2 | 3 = 0;
  if (guidedPassed) stars = 1;
  if (guidedPassed && challengePassed) stars = 2;
  if (guidedPassed && challengePassed && artifactsSubmitted && draft.teacherReviewed) {
    stars = 3;
  }

  return {
    status,
    stars,
    assisted: anyChallengeAssisted || anyGuidedAssisted,
    checks: objectiveChecks,
    updatedAt: draft.updatedAt,
  };
}

export function createDefaultEnvelope(guestMode = false): ProgressEnvelope {
  return {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    curriculumVersion: curriculum.curriculumVersion,
    profileId: createLocalProfileId(),
    alias: guestMode ? 'Guest Explorer' : 'Explorer 1',
    guestMode,
    lastVisitedRoute: null,
    preferences: {
      companionId: 'tara',
      fontScale: 'normal',
      contrastMode: 'standard',
      reducedMotion: false,
      audioEnabled: false,
    },
    progress: {},
    drafts: {},
  };
}

const VALID_COMPANIONS = new Set<CompanionId>(['tara', 'binni', 'kiko', 'nila']);
const VALID_FONT_SCALES = new Set<FontScale>(['normal', 'large', 'xlarge']);
const VALID_CONTRAST = new Set<ContrastMode>(['standard', 'high']);

export function sanitizeAlias(raw: string): string {
  const cleaned = raw.replace(/[<>]/g, '').trim().slice(0, 24);
  return cleaned || 'Explorer 1';
}

export function isValidEnvelope(value: unknown): value is ProgressEnvelope {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  if (obj.schemaVersion !== CURRENT_SCHEMA_VERSION) return false;
  if (typeof obj.profileId !== 'string' || !obj.profileId) return false;
  if (typeof obj.alias !== 'string') return false;
  if (typeof obj.guestMode !== 'boolean') return false;
  const prefs = obj.preferences as Record<string, unknown> | undefined;
  if (!prefs || typeof prefs !== 'object') return false;
  if (!VALID_COMPANIONS.has(prefs.companionId as CompanionId)) return false;
  if (!VALID_FONT_SCALES.has(prefs.fontScale as FontScale)) return false;
  if (!VALID_CONTRAST.has(prefs.contrastMode as ContrastMode)) return false;
  if (typeof prefs.reducedMotion !== 'boolean') return false;
  if (typeof prefs.audioEnabled !== 'boolean') return false;
  if (!obj.progress || typeof obj.progress !== 'object') return false;
  return true;
}

export function loadLocalEnvelope(): { envelope: ProgressEnvelope; status: StorageStatus } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { envelope: createDefaultEnvelope(false), status: 'ready' };
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidEnvelope(parsed)) {
      return { envelope: createDefaultEnvelope(false), status: 'recovered-corrupt' };
    }
    return {
      envelope: {
        ...parsed,
        alias: sanitizeAlias(parsed.alias),
        drafts: parsed.drafts && typeof parsed.drafts === 'object' ? parsed.drafts : {},
      },
      status: parsed.guestMode ? 'guest-only' : 'ready',
    };
  } catch {
    return { envelope: createDefaultEnvelope(true), status: 'unavailable' };
  }
}

export function saveLocalEnvelope(envelope: ProgressEnvelope): StorageStatus {
  if (envelope.guestMode) {
    return 'guest-only';
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope));
    return 'ready';
  } catch {
    return 'unavailable';
  }
}

export function clearLocalEnvelope(): StorageStatus {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    return 'ready';
  } catch {
    return 'unavailable';
  }
}
