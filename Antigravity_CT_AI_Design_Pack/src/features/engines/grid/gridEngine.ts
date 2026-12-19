import type { Engine, EngineResult } from '@/features/engines/types';

export type GridDirection = 'up' | 'down' | 'left' | 'right';

export interface GridCoord {
  x: number;
  y: number;
}

export interface GridConfig {
  width: number;
  height: number;
  start: GridCoord;
  goal: GridCoord;
  obstacles: GridCoord[];
  maxSteps: number;
  startLabel?: string;
  goalLabel?: string;
  obstacleLabel?: string;
}

export interface GridTraceStep {
  stepNumber: number;
  command: GridDirection;
  from: GridCoord;
  to: GridCoord;
  outcome: 'moved' | 'hit-obstacle' | 'out-of-bounds' | 'reached-goal';
}

export interface GridRunResult {
  position: GridCoord;
  trace: GridTraceStep[];
  status: 'idle' | 'stopped' | 'hit-obstacle' | 'out-of-bounds' | 'reached-goal';
  failedStepIndex: number | null;
}

export interface GridState {
  commands: GridDirection[];
  stepCursor: number;
  history: GridDirection[][];
  hasRun: boolean;
}

export type GridAction =
  | { type: 'ADD_COMMAND'; direction: GridDirection; maxSteps: number }
  | { type: 'REMOVE_COMMAND'; index: number }
  | { type: 'MOVE_COMMAND'; index: number; delta: -1 | 1 }
  | { type: 'CLEAR_COMMANDS' }
  | { type: 'STEP_FORWARD'; config: GridConfig }
  | { type: 'RUN_ALL'; config: GridConfig }
  | { type: 'RESET_TRACE' }
  | { type: 'UNDO' }
  | { type: 'SET_COMMANDS'; commands: GridDirection[] }
  | { type: 'RESET'; config: GridConfig; seed: number };

const MAX_HISTORY = 30;

const DELTAS: Record<GridDirection, GridCoord> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

export const DIRECTION_LABELS: Record<GridDirection, string> = {
  up: 'Up',
  down: 'Down',
  left: 'Left',
  right: 'Right',
};

function pushHistory(history: GridDirection[][], current: GridDirection[]): GridDirection[][] {
  const next = [...history, [...current]];
  return next.length > MAX_HISTORY ? next.slice(next.length - MAX_HISTORY) : next;
}

function isObstacle(coord: GridCoord, obstacles: GridCoord[]): boolean {
  return obstacles.some((o) => o.x === coord.x && o.y === coord.y);
}

/**
 * Pure deterministic grid interpreter.
 * Coordinate convention: x increases right (0..width-1), y increases downward (0..height-1).
 */
export function runGridProgram(
  commands: readonly GridDirection[],
  config: GridConfig,
  limitSteps?: number,
): GridRunResult {
  const maxExec = Math.min(
    commands.length,
    config.maxSteps,
    limitSteps === undefined ? commands.length : Math.max(0, limitSteps),
  );

  let current: GridCoord = { ...config.start };
  const trace: GridTraceStep[] = [];

  if (maxExec === 0) {
    return {
      position: current,
      trace,
      status: 'idle',
      failedStepIndex: null,
    };
  }

  for (let i = 0; i < maxExec; i += 1) {
    const command = commands[i]!;
    const delta = DELTAS[command];
    const next: GridCoord = { x: current.x + delta.x, y: current.y + delta.y };

    if (next.x < 0 || next.x >= config.width || next.y < 0 || next.y >= config.height) {
      trace.push({
        stepNumber: i + 1,
        command,
        from: current,
        to: next,
        outcome: 'out-of-bounds',
      });
      return {
        position: current,
        trace,
        status: 'out-of-bounds',
        failedStepIndex: i,
      };
    }

    if (isObstacle(next, config.obstacles)) {
      trace.push({
        stepNumber: i + 1,
        command,
        from: current,
        to: next,
        outcome: 'hit-obstacle',
      });
      return {
        position: current,
        trace,
        status: 'hit-obstacle',
        failedStepIndex: i,
      };
    }

    current = next;
    const atGoal = current.x === config.goal.x && current.y === config.goal.y;
    trace.push({
      stepNumber: i + 1,
      command,
      from: trace.length > 0 ? trace[trace.length - 1]!.to : config.start,
      to: current,
      outcome: atGoal ? 'reached-goal' : 'moved',
    });

    if (atGoal) {
      return {
        position: current,
        trace,
        status: 'reached-goal',
        failedStepIndex: null,
      };
    }
  }

  return {
    position: current,
    trace,
    status: 'stopped',
    failedStepIndex: null,
  };
}

export function evaluateGrid(state: GridState, config: GridConfig): EngineResult {
  if (state.commands.length === 0) {
    return {
      objectiveChecks: { hasCommands: false, legalPath: false, reachedGoal: false },
      feedback: {
        text: 'Add arrow commands first, then run or step through your path.',
        hintKey: 'empty-program',
        tone: 'warn',
      },
      evidence: { commands: '', stepsUsed: 0 },
      passed: false,
    };
  }

  const run = runGridProgram(state.commands, config);

  if (run.status === 'hit-obstacle') {
    const failed = run.trace[run.failedStepIndex ?? 0];
    const obsName = config.obstacleLabel ?? 'an obstacle';
    return {
      objectiveChecks: { hasCommands: true, legalPath: false, reachedGoal: false },
      feedback: {
        text: `Step ${failed?.stepNumber ?? 1} (${DIRECTION_LABELS[failed?.command ?? 'right']}) bumped into ${obsName} at (${failed?.to.x ?? 0}, ${failed?.to.y ?? 0}). Try steering around it.`,
        hintKey: 'collision',
        tone: 'warn',
      },
      evidence: {
        commands: state.commands.join(' -> '),
        stepsUsed: run.trace.length,
        collisionAt: `(${failed?.to.x ?? 0},${failed?.to.y ?? 0})`,
      },
      passed: false,
    };
  }

  if (run.status === 'out-of-bounds') {
    const failed = run.trace[run.failedStepIndex ?? 0];
    return {
      objectiveChecks: { hasCommands: true, legalPath: false, reachedGoal: false },
      feedback: {
        text: `Step ${failed?.stepNumber ?? 1} (${DIRECTION_LABELS[failed?.command ?? 'right']}) stepped outside the garden grid. Stay inside columns 0–${config.width - 1} and rows 0–${config.height - 1}.`,
        hintKey: 'bounds',
        tone: 'warn',
      },
      evidence: {
        commands: state.commands.join(' -> '),
        stepsUsed: run.trace.length,
      },
      passed: false,
    };
  }

  if (run.status === 'reached-goal') {
    return {
      objectiveChecks: { hasCommands: true, legalPath: true, reachedGoal: true },
      feedback: {
        text: `Goal reached in ${run.trace.length} steps at (${config.goal.x}, ${config.goal.y}) with zero collisions!`,
        tone: 'ok',
      },
      evidence: {
        commands: state.commands.join(' -> '),
        stepsUsed: run.trace.length,
        finalCoord: `(${run.position.x},${run.position.y})`,
      },
      passed: true,
    };
  }

  return {
    objectiveChecks: { hasCommands: true, legalPath: true, reachedGoal: false },
    feedback: {
      text: `No collisions so far, and the robot stopped at (${run.position.x}, ${run.position.y}). Add more arrows to reach (${config.goal.x}, ${config.goal.y}).`,
      hintKey: 'short-path',
      tone: 'warn',
    },
    evidence: {
      commands: state.commands.join(' -> '),
      stepsUsed: run.trace.length,
      finalCoord: `(${run.position.x},${run.position.y})`,
    },
    passed: false,
  };
}

export function initGridState(_config: GridConfig, _seed: number): GridState {
  return {
    commands: [],
    stepCursor: 0,
    history: [],
    hasRun: false,
  };
}

export const gridEngine: Engine<GridConfig, GridState, GridAction> = {
  id: 'grid',
  init: initGridState,
  reset: initGridState,
  reduce(state, action) {
    switch (action.type) {
      case 'ADD_COMMAND': {
        if (state.commands.length >= action.maxSteps) return state;
        return {
          commands: [...state.commands, action.direction],
          stepCursor: 0,
          hasRun: false,
          history: pushHistory(state.history, state.commands),
        };
      }
      case 'REMOVE_COMMAND': {
        if (action.index < 0 || action.index >= state.commands.length) return state;
        const next = state.commands.filter((_, i) => i !== action.index);
        return {
          commands: next,
          stepCursor: 0,
          hasRun: false,
          history: pushHistory(state.history, state.commands),
        };
      }
      case 'MOVE_COMMAND': {
        const target = action.index + action.delta;
        if (target < 0 || target >= state.commands.length) return state;
        const next = [...state.commands];
        const a = next[action.index]!;
        const b = next[target]!;
        next[action.index] = b;
        next[target] = a;
        return {
          commands: next,
          stepCursor: 0,
          hasRun: false,
          history: pushHistory(state.history, state.commands),
        };
      }
      case 'CLEAR_COMMANDS':
        if (state.commands.length === 0) return state;
        return {
          commands: [],
          stepCursor: 0,
          hasRun: false,
          history: pushHistory(state.history, state.commands),
        };
      case 'STEP_FORWARD': {
        if (state.commands.length === 0) return state;
        const fullRun = runGridProgram(state.commands, action.config);
        const nextCursor = Math.min(state.stepCursor + 1, fullRun.trace.length);
        return {
          ...state,
          stepCursor: nextCursor,
          hasRun: true,
        };
      }
      case 'RUN_ALL': {
        const fullRun = runGridProgram(state.commands, action.config);
        return {
          ...state,
          stepCursor: fullRun.trace.length,
          hasRun: true,
        };
      }
      case 'RESET_TRACE':
        return { ...state, stepCursor: 0, hasRun: false };
      case 'UNDO': {
        if (state.history.length === 0) return state;
        const previous = state.history[state.history.length - 1]!;
        return {
          commands: [...previous],
          stepCursor: 0,
          hasRun: false,
          history: state.history.slice(0, -1),
        };
      }
      case 'SET_COMMANDS':
        return {
          commands: [...action.commands],
          stepCursor: 0,
          hasRun: false,
          history: pushHistory(state.history, state.commands),
        };
      case 'RESET':
        return initGridState(action.config, action.seed);
      default:
        return state;
    }
  },
  evaluate: evaluateGrid,
  serialize(state) {
    return { commands: state.commands };
  },
};
