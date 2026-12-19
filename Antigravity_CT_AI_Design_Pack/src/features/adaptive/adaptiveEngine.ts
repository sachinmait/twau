import type { CompanionId, MentorExpression } from '@/features/companions/companions';
import { getAllMissions } from '@/features/curriculum/curriculum';
import type { MissionProgress } from '@/features/curriculum/types';
import type { MissionDraft, TaskCheckRecord } from '@/features/progress/storage';
import type { MissionLessonConfig } from '@/features/worksheets/types';

export interface TaskAttemptRecord {
  attempts: number;
  consecutiveIncorrect: number;
  maxHintLevelUsed: number;
  lastUpdatedAt: string;
}

export type AdaptiveActionType =
  | 'conceptual-hint'
  | 'highlight-step'
  | 'worked-example'
  | 'independent-retry'
  | 'next-challenge'
  | 'advanced-extension'
  | 'welcome-recap'
  | 'neutral';

export interface AdaptiveResponse {
  mentorId: CompanionId;
  expression: MentorExpression;
  actionType: AdaptiveActionType;
  headline: string;
  message: string;
  recommendedHintLevel: 0 | 1 | 2 | 3 | 4 | 5;
  offerFreshPractice: boolean;
  offerAdvancedChallenge: boolean;
}

/**
 * Pure client-side rule-based adaptive learning evaluator.
 * Implements all 7 adaptive learner-behaviour rules without penalties or remote AI.
 */
export function evaluateAdaptiveTaskResponse(
  checkRecord: TaskCheckRecord | undefined,
  attempt: TaskAttemptRecord | undefined,
  replayedIndependently = false,
): AdaptiveResponse {
  if (!checkRecord) {
    return {
      mentorId: 'binni',
      expression: 'demonstrating',
      actionType: 'neutral',
      headline: 'Ready to try',
      message: 'Attempt the task at your own pace. Select Need Help if you would like a guiding question.',
      recommendedHintLevel: 0,
      offerFreshPractice: false,
      offerAdvancedChallenge: false,
    };
  }

  // Case 1–3: Incorrect attempts (progressive client-side remediation)
  if (!checkRecord.passed && checkRecord.status === 'needs-revision') {
    const misses = Math.max(1, attempt?.consecutiveIncorrect ?? 1);
    if (misses === 1) {
      return {
        mentorId: 'kiko',
        expression: 'hint',
        actionType: 'conceptual-hint',
        headline: 'Check one detail',
        message: 'That attempt did not match yet. Open Need Help (Step 1 or 2) for a small conceptual clue, then try again.',
        recommendedHintLevel: 2,
        offerFreshPractice: false,
        offerAdvancedChallenge: false,
      };
    }
    if (misses === 2) {
      return {
        mentorId: 'kiko',
        expression: 'thinking',
        actionType: 'highlight-step',
        headline: 'Focus on the key relationship',
        message: 'Look closely at the step highlighted in the feedback above. Open Need Help (Step 3) to pinpoint the exact rule or item.',
        recommendedHintLevel: 3,
        offerFreshPractice: false,
        offerAdvancedChallenge: false,
      };
    }
    return {
      mentorId: 'binni',
      expression: 'demonstrating',
      actionType: 'worked-example',
      headline: 'Review a simpler worked example',
      message: 'Let us look at a parallel worked example together before trying again. Open Need Help (Step 4) or replay Watch and Learn.',
      recommendedHintLevel: 4,
      offerFreshPractice: false,
      offerAdvancedChallenge: false,
    };
  }

  // Case 4: Correct with assistance -> offer independent fresh practice (never treat assisted completion as mastery)
  if (checkRecord.passed && checkRecord.assisted && !replayedIndependently) {
    return {
      mentorId: 'kiko',
      expression: 'encouraging',
      actionType: 'independent-retry',
      headline: 'Solved with assistance',
      message: 'You reached the right result using hints. Try a similar problem independently to confirm your understanding.',
      recommendedHintLevel: 0,
      offerFreshPractice: true,
      offerAdvancedChallenge: false,
    };
  }

  // Case 5: Correct independent response -> confirm demonstrated understanding & unlock progression
  if (checkRecord.passed && (!checkRecord.assisted || replayedIndependently)) {
    return {
      mentorId: 'nila',
      expression: 'recognising',
      actionType: 'next-challenge',
      headline: 'Independent understanding demonstrated',
      message: 'Your reasoning matched the objective check without needing the worked solution. Continue to the next step whenever ready.',
      recommendedHintLevel: 0,
      offerFreshPractice: false,
      offerAdvancedChallenge: false,
    };
  }

  return {
    mentorId: 'nila',
    expression: 'explaining',
    actionType: 'neutral',
    headline: 'Saved for review',
    message: 'Your response is saved locally. Check the self-evaluation rubric and share it with your teacher when required.',
    recommendedHintLevel: 0,
    offerFreshPractice: false,
    offerAdvancedChallenge: false,
  };
}

export interface MissionMasterySummary {
  totalObjectiveTasks: number;
  passedObjectiveTasks: number;
  independentMasteryTasks: number;
  assistedOnlyTasks: number;
  demonstratedMastery: boolean;
  offerAdvancedChallenge: boolean;
  returningAfterBreak: boolean;
  masteryLabel: string;
}

/**
 * Separates completion from demonstrated independent conceptual mastery.
 * Completion alone or assisted completion never claims conceptual mastery.
 */
export function computeMissionMastery(
  draft: MissionDraft,
  config: MissionLessonConfig,
  nowMs = Date.now(),
): MissionMasterySummary {
  const objIds = config.completion.objectiveTaskIds;
  let passedObjectiveTasks = 0;
  let independentMasteryTasks = 0;
  let assistedOnlyTasks = 0;

  for (const id of objIds) {
    const rec = draft.checks[id];
    if (rec?.passed) {
      passedObjectiveTasks += 1;
      const replayedClean = Boolean(draft.replaySolvedIndependent[id]);
      if (!rec.assisted || replayedClean) {
        independentMasteryTasks += 1;
      } else {
        assistedOnlyTasks += 1;
      }
    }
  }

  const demonstratedMastery =
    objIds.length > 0 && independentMasteryTasks === objIds.length;

  const updatedMs = Date.parse(draft.updatedAt);
  const hasPriorActivity =
    Boolean(draft.connectPredictionId) ||
    Object.keys(draft.answers).length > 0 ||
    Object.keys(draft.checks).length > 0;
  // Offer a short recap when returning after >= 10 minutes away on an unfinished mission
  const returningAfterBreak =
    hasPriorActivity &&
    !demonstratedMastery &&
    Number.isFinite(updatedMs) &&
    nowMs - updatedMs >= 10 * 60 * 1000;

  let masteryLabel = 'Not started';
  if (demonstratedMastery) {
    masteryLabel = 'Independent mastery demonstrated';
  } else if (passedObjectiveTasks === objIds.length && objIds.length > 0) {
    masteryLabel = 'Completed with assistance (try independent practice)';
  } else if (hasPriorActivity) {
    masteryLabel = 'In progress';
  }

  return {
    totalObjectiveTasks: objIds.length,
    passedObjectiveTasks,
    independentMasteryTasks,
    assistedOnlyTasks,
    demonstratedMastery,
    offerAdvancedChallenge: demonstratedMastery,
    returningAfterBreak,
    masteryLabel,
  };
}

/**
 * Recommends the next appropriate mission for the Learning Passport based on demonstrated mastery.
 */
export function recommendNextMission(
  progressMap: Record<string, MissionProgress>,
  preferredGrade?: 3 | 4 | 5 | 6,
): { missionId: string; title: string; reason: string } | null {
  const all = getAllMissions();
  const scoped = preferredGrade ? all.filter((c) => c.grade.grade === preferredGrade) : all;
  const searchList = scoped.length > 0 ? scoped : all;

  // 1. If a mission was finished with assistance only, suggest revisiting for independent practice
  for (const ctx of searchList) {
    const p = progressMap[ctx.mission.id];
    if (p && p.status !== 'not-started' && p.assisted && p.stars >= 1) {
      return {
        missionId: ctx.mission.id,
        title: ctx.mission.title,
        reason: 'Completed with hints earlier. Revisit to practise independently.',
      };
    }
  }

  // 2. Otherwise recommend the next in-progress or not-started mission
  for (const ctx of searchList) {
    const p = progressMap[ctx.mission.id];
    if (!p || p.status === 'not-started' || p.status === 'in-progress') {
      return {
        missionId: ctx.mission.id,
        title: ctx.mission.title,
        reason: p?.status === 'in-progress'
          ? 'Continue where you paused.'
          : 'Next recommended mission in sequence.',
      };
    }
  }

  return null;
}
