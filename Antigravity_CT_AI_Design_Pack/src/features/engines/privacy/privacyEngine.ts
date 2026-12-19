import type { EngineResult } from '@/features/engines/types';

export interface PrivacyCard {
  id: string;
  text: string;
  expectedCategory: string;
  explanation: string;
}

export interface PrivacyClassifyConfig {
  mode: 'classify';
  categories: { id: string; label: string }[];
  cards: PrivacyCard[];
  feedback?: { correct?: string; incorrect?: string };
}

export interface RoutineSlot {
  id: string;
  label: string;
  minHours: number;
  maxHours: number;
  defaultHours: number;
}

export interface PrivacyRoutineConfig {
  mode: 'routine';
  totalHours: number;
  slots: RoutineSlot[];
  guidanceNote: string;
}

export type PrivacyConfig = PrivacyClassifyConfig | PrivacyRoutineConfig;

export interface PrivacyAnswer {
  assignments?: Record<string, string>;
  hours?: Record<string, number>;
}

export function evaluatePrivacy(answer: PrivacyAnswer, config: PrivacyConfig): EngineResult {
  if (config.mode === 'classify') {
    const assignments = answer.assignments ?? {};
    const doneCount = config.cards.filter((c) => Boolean(assignments[c.id])).length;
    if (doneCount < config.cards.length) {
      return {
        objectiveChecks: { allSorted: false, accurate: false },
        feedback: {
          text: `Choose a category for every fictional card (${doneCount}/${config.cards.length} done).`,
          tone: 'warn',
        },
        evidence: { doneCount },
        passed: false,
      };
    }

    const wrong = config.cards.find((c) => assignments[c.id] !== c.expectedCategory);
    if (wrong) {
      return {
        objectiveChecks: { allSorted: true, accurate: false },
        feedback: {
          text: `Re-check "${wrong.text}": ${wrong.explanation}`,
          tone: 'warn',
        },
        evidence: { firstWrong: wrong.id },
        passed: false,
      };
    }

    return {
      objectiveChecks: { allSorted: true, accurate: true },
      feedback: {
        text:
          config.feedback?.correct ??
          'Every scenario card sorted safely with strong reasoning!',
        tone: 'ok',
      },
      evidence: { cardsCount: config.cards.length },
      passed: true,
    };
  }

  // Balanced daily routine clock (reflective, non-punitive, ensures realistic 24h total + rest/offline balance)
  const hours = answer.hours ?? {};
  const total = config.slots.reduce(
    (sum, s) => sum + (typeof hours[s.id] === 'number' ? hours[s.id]! : s.defaultHours),
    0,
  );

  if (total !== config.totalHours) {
    return {
      objectiveChecks: { sumsTo24: false, includesRest: false },
      feedback: {
        text: `Your routine clock currently totals ${total} hours. Adjust the activities so a full day adds up to ${config.totalHours} hours.`,
        tone: 'warn',
      },
      evidence: { totalHours: total },
      passed: false,
    };
  }

  const outOfRange = config.slots.find((s) => {
    const h = typeof hours[s.id] === 'number' ? hours[s.id]! : s.defaultHours;
    return h < s.minHours || h > s.maxHours;
  });

  if (outOfRange) {
    return {
      objectiveChecks: { sumsTo24: true, includesRest: false },
      feedback: {
        text: `Check "${outOfRange.label}"—a healthy fictional routine usually leaves between ${outOfRange.minHours} and ${outOfRange.maxHours} hours for it so there is time for sleep, play, and offline rest.`,
        tone: 'warn',
      },
      evidence: { totalHours: total, checkSlot: outOfRange.id },
      passed: false,
    };
  }

  return {
    objectiveChecks: { sumsTo24: true, includesRest: true },
    feedback: {
      text: `Balanced ${config.totalHours}-hour fictional routine saved! ${config.guidanceNote}`,
      tone: 'ok',
    },
    evidence: { totalHours: total },
    passed: true,
  };
}
