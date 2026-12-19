import type { EngineResult } from '@/features/engines/types';

export interface SortableItem {
  id: string;
  label: string;
  attributes: Record<string, string>;
  /** Explicit allowed categories (supports multi-label/ambiguous items) */
  allowedCategories: string[];
}

export interface SortTaskConfig {
  mode: 'sort';
  attributeName: string;
  categories: { id: string; label: string }[];
  items: SortableItem[];
  feedback?: { correct?: string; incorrect?: string };
}

export interface PatternTaskConfig {
  mode: 'pattern';
  sequence: string[];
  blanksCount: number;
  choices: string[];
  expectedNext: string[];
  ruleOptions: { id: string; text: string }[];
  expectedRuleId: string;
  feedback?: { correct?: string; incorrect?: string };
}

export type SortPatternConfig = SortTaskConfig | PatternTaskConfig;

export interface SortPatternAnswer {
  /** For mode === 'sort': itemId -> categoryId */
  placements?: Record<string, string>;
  /** For mode === 'pattern': chosen next items */
  nextItems?: string[];
  ruleId?: string | null;
}

export function evaluateSortPattern(
  answer: SortPatternAnswer,
  config: SortPatternConfig,
): EngineResult {
  if (config.mode === 'sort') {
    const placements = answer.placements ?? {};
    const placedCount = config.items.filter((it) => Boolean(placements[it.id])).length;
    if (placedCount < config.items.length) {
      return {
        objectiveChecks: { allPlaced: false, validGrouping: false },
        feedback: {
          text: `Place all ${config.items.length} items into a group before checking (${placedCount}/${config.items.length} placed).`,
          tone: 'warn',
        },
        evidence: { placedCount },
        passed: false,
      };
    }

    const wrongItems = config.items.filter((it) => {
      const assigned = placements[it.id];
      return !assigned || !it.allowedCategories.includes(assigned);
    });

    if (wrongItems.length > 0) {
      const first = wrongItems[0]!;
      return {
        objectiveChecks: { allPlaced: true, validGrouping: false },
        feedback: {
          text:
            config.feedback?.incorrect ??
            `Check "${first.label}" — look closely at its ${config.attributeName} to choose a matching group.`,
          tone: 'warn',
        },
        evidence: { wrongCount: wrongItems.length, firstWrong: first.id },
        passed: false,
      };
    }

    return {
      objectiveChecks: { allPlaced: true, validGrouping: true },
      feedback: {
        text:
          config.feedback?.correct ??
          `All ${config.items.length} items are grouped accurately by ${config.attributeName}!`,
        tone: 'ok',
      },
      evidence: { placedCount, attribute: config.attributeName },
      passed: true,
    };
  }

  // Pattern mode
  const nextItems = answer.nextItems ?? [];
  const ruleId = answer.ruleId ?? null;
  if (nextItems.length < config.expectedNext.length || !ruleId) {
    return {
      objectiveChecks: { completedBlanks: false, validRule: false },
      feedback: {
        text: `Fill in all ${config.expectedNext.length} missing pattern slots and choose the repeating rule.`,
        tone: 'warn',
      },
      evidence: { filled: nextItems.length },
      passed: false,
    };
  }

  const seqMatch = config.expectedNext.every((exp, idx) => nextItems[idx] === exp);
  const ruleMatch = ruleId === config.expectedRuleId;

  if (!seqMatch || !ruleMatch) {
    return {
      objectiveChecks: { completedBlanks: seqMatch, validRule: ruleMatch },
      feedback: {
        text: !seqMatch
          ? 'Look at the repeating unit from the start—one of your next pattern elements breaks the repeat.'
          : 'Your next elements fit, now check which rule description matches the exact repeating core.',
        tone: 'warn',
      },
      evidence: { seqMatch, ruleMatch },
      passed: false,
    };
  }

  return {
    objectiveChecks: { completedBlanks: true, validRule: true },
    feedback: {
      text:
        config.feedback?.correct ??
        'Pattern extended and rule identified accurately!',
      tone: 'ok',
    },
    evidence: { nextItems: nextItems.join(', '), ruleId },
    passed: true,
  };
}
