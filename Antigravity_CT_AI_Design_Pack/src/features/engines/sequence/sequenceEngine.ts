import { deterministicShuffle } from '@/features/engines/prng';
import type { Engine, EngineResult } from '@/features/engines/types';

export interface SequenceCard {
  id: string;
  text: string;
  icon?: string;
}

export interface SequenceConfig {
  cards: SequenceCard[];
  /** Prerequisite pairs [mustComeFirst, mustComeAfter] — accepts any valid topological order */
  requiresBefore?: [string, string][];
  /** Strict order if no prerequisite DAG is given */
  expectedOrder?: string[];
  /** When true (e.g., recurring life cycle), cyclic rotations of expectedOrder are accepted */
  allowCycleRotation?: boolean;
  /** Optional explicit starting order (e.g., debugging a scrambled buggy sequence) */
  initialOrder?: string[];
  feedback?: {
    correct?: string;
    incorrect?: string;
  };
}

export interface SequenceState {
  order: string[];
  selectedIndex: number | null;
  history: string[][];
}

export type SequenceAction =
  | { type: 'MOVE_ITEM'; fromIndex: number; toIndex: number }
  | { type: 'MOVE_BY'; index: number; delta: -1 | 1 }
  | { type: 'TAP_SELECT_OR_SWAP'; index: number }
  | { type: 'CLEAR_SELECTION' }
  | { type: 'UNDO' }
  | { type: 'SET_ORDER'; order: string[] }
  | { type: 'RESET'; config: SequenceConfig; seed: number };

const MAX_HISTORY = 30;

function pushHistory(history: string[][], current: string[]): string[][] {
  const next = [...history, [...current]];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

function isCyclicRotation(actual: string[], expected: string[]): boolean {
  if (actual.length !== expected.length || actual.length === 0) return false;
  const startIdx = expected.indexOf(actual[0]!);
  if (startIdx === -1) return false;
  for (let i = 0; i < actual.length; i += 1) {
    if (actual[i] !== expected[(startIdx + i) % expected.length]) {
      return false;
    }
  }
  return true;
}

export function evaluateSequence(state: SequenceState, config: SequenceConfig): EngineResult {
  const cardIds = new Set(config.cards.map((c) => c.id));
  const cardById = new Map(config.cards.map((c) => [c.id, c]));

  const allPresent =
    state.order.length === config.cards.length &&
    new Set(state.order).size === config.cards.length &&
    state.order.every((id) => cardIds.has(id));

  if (!allPresent) {
    return {
      objectiveChecks: { completeCards: false, validOrder: false },
      feedback: {
        text: 'Make sure every step card is placed once in your sequence before checking.',
        hintKey: 'missing-cards',
        tone: 'warn',
      },
      evidence: { cardCount: state.order.length, sequence: state.order.join(' -> ') },
      passed: false,
    };
  }

  // Case 1: Prerequisite DAG constraints (supports alternate valid orders!)
  if (config.requiresBefore && config.requiresBefore.length > 0) {
    const pos = new Map(state.order.map((id, idx) => [id, idx]));
    for (const [firstId, secondId] of config.requiresBefore) {
      const p1 = pos.get(firstId);
      const p2 = pos.get(secondId);
      if (p1 === undefined || p2 === undefined || p1 > p2) {
        const firstLabel = cardById.get(firstId)?.text ?? firstId;
        const secondLabel = cardById.get(secondId)?.text ?? secondId;
        return {
          objectiveChecks: { completeCards: true, validOrder: false },
          feedback: {
            text: `Check the order: "${firstLabel}" needs to happen before "${secondLabel}". Move "${firstLabel}" earlier.`,
            hintKey: `prereq:${firstId}:${secondId}`,
            tone: 'warn',
          },
          evidence: {
            sequence: state.order.join(' -> '),
            firstBrokenPair: `${firstId}->${secondId}`,
          },
          passed: false,
        };
      }
    }

    return {
      objectiveChecks: { completeCards: true, validOrder: true },
      feedback: {
        text:
          config.feedback?.correct ??
          'Every prerequisite rule is satisfied! Your sequence works cleanly from start to finish.',
        tone: 'ok',
      },
      evidence: {
        sequence: state.order.join(' -> '),
        stepsCount: state.order.length,
      },
      passed: true,
    };
  }

  // Case 2: Explicit expected order (with optional valid cycle rotation)
  if (config.expectedOrder && config.expectedOrder.length > 0) {
    const exactMatch =
      state.order.length === config.expectedOrder.length &&
      state.order.every((id, idx) => id === config.expectedOrder![idx]);
    const rotationMatch =
      Boolean(config.allowCycleRotation) && isCyclicRotation(state.order, config.expectedOrder);

    if (exactMatch || rotationMatch) {
      return {
        objectiveChecks: { completeCards: true, validOrder: true },
        feedback: {
          text:
            config.feedback?.correct ??
            (rotationMatch && !exactMatch
              ? 'Great cycle! Each stage leads cleanly into the next stage around the cycle.'
              : 'Well ordered! Every step happens in the right sequence.'),
          tone: 'ok',
        },
        evidence: {
          sequence: state.order.join(' -> '),
          stepsCount: state.order.length,
          usedCycleRotation: rotationMatch && !exactMatch,
        },
        passed: true,
      };
    }

    // Find the first out-of-place step to provide specific guidance
    const firstMismatchIdx = state.order.findIndex((id, idx) => id !== config.expectedOrder![idx]);
    const misplacedId = state.order[firstMismatchIdx];
    const expectedId = config.expectedOrder[firstMismatchIdx];
    const misplacedLabel = misplacedId ? (cardById.get(misplacedId)?.text ?? misplacedId) : '';
    const expectedLabel = expectedId ? (cardById.get(expectedId)?.text ?? expectedId) : '';

    return {
      objectiveChecks: { completeCards: true, validOrder: false },
      feedback: {
        text:
          config.feedback?.incorrect ??
          `Look closely at Step ${firstMismatchIdx + 1}: "${misplacedLabel}" happens too soon or out of order. Think about whether "${expectedLabel}" should come there instead.`,
        hintKey: `mismatch:${firstMismatchIdx}`,
        tone: 'warn',
      },
      evidence: {
        sequence: state.order.join(' -> '),
        firstMismatchStep: firstMismatchIdx + 1,
      },
      passed: false,
    };
  }

  return {
    objectiveChecks: { completeCards: true, validOrder: true },
    feedback: { text: 'Your steps are arranged and saved.', tone: 'ok' },
    evidence: { sequence: state.order.join(' -> '), stepsCount: state.order.length },
    passed: true,
  };
}

export function initSequenceState(config: SequenceConfig, seed: number): SequenceState {
  if (config.initialOrder && config.initialOrder.length === config.cards.length) {
    return {
      order: [...config.initialOrder],
      selectedIndex: null,
      history: [],
    };
  }

  const ids = config.cards.map((c) => c.id);
  let shuffled = deterministicShuffle(ids, seed);

  // Ensure initial state is not already trivially solved if more than 1 card exists
  if (shuffled.length > 1) {
    const check = evaluateSequence({ order: shuffled, selectedIndex: null, history: [] }, config);
    if (check.passed) {
      shuffled = [...shuffled.slice(1), shuffled[0]!];
      const recheck = evaluateSequence(
        { order: shuffled, selectedIndex: null, history: [] },
        config,
      );
      if (recheck.passed && shuffled.length >= 2) {
        [shuffled[0], shuffled[1]] = [shuffled[1]!, shuffled[0]!];
      }
    }
  }

  return {
    order: shuffled,
    selectedIndex: null,
    history: [],
  };
}

export const sequenceEngine: Engine<SequenceConfig, SequenceState, SequenceAction> = {
  id: 'sequence',
  init: initSequenceState,
  reset: initSequenceState,
  reduce(state, action) {
    switch (action.type) {
      case 'MOVE_ITEM': {
        const { fromIndex, toIndex } = action;
        if (
          fromIndex === toIndex ||
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= state.order.length ||
          toIndex >= state.order.length
        ) {
          return state;
        }
        const nextOrder = [...state.order];
        const [moved] = nextOrder.splice(fromIndex, 1);
        if (!moved) return state;
        nextOrder.splice(toIndex, 0, moved);
        return {
          order: nextOrder,
          selectedIndex: null,
          history: pushHistory(state.history, state.order),
        };
      }
      case 'MOVE_BY': {
        const target = action.index + action.delta;
        if (target < 0 || target >= state.order.length) return state;
        const nextOrder = [...state.order];
        const a = nextOrder[action.index]!;
        const b = nextOrder[target]!;
        nextOrder[action.index] = b;
        nextOrder[target] = a;
        return {
          order: nextOrder,
          selectedIndex: null,
          history: pushHistory(state.history, state.order),
        };
      }
      case 'TAP_SELECT_OR_SWAP': {
        if (action.index < 0 || action.index >= state.order.length) return state;
        if (state.selectedIndex === null) {
          return { ...state, selectedIndex: action.index };
        }
        if (state.selectedIndex === action.index) {
          return { ...state, selectedIndex: null };
        }
        const nextOrder = [...state.order];
        const a = nextOrder[state.selectedIndex]!;
        const b = nextOrder[action.index]!;
        nextOrder[state.selectedIndex] = b;
        nextOrder[action.index] = a;
        return {
          order: nextOrder,
          selectedIndex: null,
          history: pushHistory(state.history, state.order),
        };
      }
      case 'CLEAR_SELECTION':
        return { ...state, selectedIndex: null };
      case 'UNDO': {
        if (state.history.length === 0) return state;
        const previous = state.history[state.history.length - 1]!;
        return {
          order: [...previous],
          selectedIndex: null,
          history: state.history.slice(0, -1),
        };
      }
      case 'SET_ORDER':
        return {
          order: [...action.order],
          selectedIndex: null,
          history: pushHistory(state.history, state.order),
        };
      case 'RESET':
        return initSequenceState(action.config, action.seed);
      default:
        return state;
    }
  },
  evaluate: evaluateSequence,
  serialize(state) {
    return { order: state.order };
  },
};
