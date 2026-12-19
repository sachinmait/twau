import { describe, expect, it } from 'vitest';
import g3u1m1 from '@/data/missions/g3/u1/G3-U1-M1.json';
import g3u1m2 from '@/data/missions/g3/u1/G3-U1-M2.json';
import g3u1m3 from '@/data/missions/g3/u1/G3-U1-M3.json';
import g3u1m4 from '@/data/missions/g3/u1/G3-U1-M4.json';
import { gridEngine, runGridProgram } from '@/features/engines/grid/gridEngine';
import { sequenceEngine, type SequenceConfig } from '@/features/engines/sequence/sequenceEngine';
import { evaluateUnitStamps } from '@/features/progress/stamps';
import { computeMissionProgress, createEmptyDraft } from '@/features/progress/storage';
import type {
  GridTaskConfig,
  MissionLessonConfig,
  ReorderTaskConfig,
} from '@/features/worksheets/types';

const m1 = g3u1m1 as MissionLessonConfig;
const m2 = g3u1m2 as MissionLessonConfig;
const m3 = g3u1m3 as MissionLessonConfig;
const m4 = g3u1m4 as MissionLessonConfig;

describe('sequenceEngine pure evaluator & state machine', () => {
  const lemonTask = m1.worksheet.find((t) => t.id === 'q2') as ReorderTaskConfig;
  const lemonConfig: SequenceConfig = {
    cards: lemonTask.cards,
    requiresBefore: lemonTask.requiresBefore,
    feedback: lemonTask.feedback,
  };

  it('accepts multiple alternate valid prerequisite orders for lemon water', () => {
    const orderA = ['glass', 'water', 'lemon', 'sugar', 'mix', 'serve'];
    const orderB = ['glass', 'sugar', 'lemon', 'water', 'mix', 'serve'];
    const resA = sequenceEngine.evaluate({ order: orderA, selectedIndex: null, history: [] }, lemonConfig);
    const resB = sequenceEngine.evaluate({ order: orderB, selectedIndex: null, history: [] }, lemonConfig);
    expect(resA.passed).toBe(true);
    expect(resB.passed).toBe(true);
  });

  it('explains the exact broken prerequisite on invalid sequence', () => {
    const badOrder = ['water', 'glass', 'lemon', 'sugar', 'mix', 'serve'];
    const res = sequenceEngine.evaluate({ order: badOrder, selectedIndex: null, history: [] }, lemonConfig);
    expect(res.passed).toBe(false);
    expect(res.feedback.text).toContain('Get a clean glass');
    expect(res.feedback.text).toContain('Pour water');
  });

  it('supports valid cyclic rotations for butterfly life cycle and rejects broken swaps', () => {
    const butterflyTask = m2.worksheet.find((t) => t.id === 'q2') as ReorderTaskConfig;
    const cfg: SequenceConfig = {
      cards: butterflyTask.cards,
      expectedOrder: butterflyTask.expectedOrder,
      allowCycleRotation: butterflyTask.allowCycleRotation,
    };

    const rotated = sequenceEngine.evaluate(
      { order: ['larva', 'pupa', 'adult', 'egg'], selectedIndex: null, history: [] },
      cfg,
    );
    expect(rotated.passed).toBe(true);

    const swapped = sequenceEngine.evaluate(
      { order: ['egg', 'pupa', 'larva', 'adult'], selectedIndex: null, history: [] },
      cfg,
    );
    expect(swapped.passed).toBe(false);
  });

  it('supports tap-to-swap, move-by, undo, and deterministic seeded reset', () => {
    const initA = sequenceEngine.init(lemonConfig, 42);
    const initB = sequenceEngine.init(lemonConfig, 42);
    expect(initA.order).toEqual(initB.order);

    const moved = sequenceEngine.reduce(initA, { type: 'MOVE_BY', index: 0, delta: 1 });
    expect(moved.order[1]).toBe(initA.order[0]);
    expect(moved.history).toHaveLength(1);

    const undone = sequenceEngine.reduce(moved, { type: 'UNDO' });
    expect(undone.order).toEqual(initA.order);

    const s1 = sequenceEngine.reduce(initA, { type: 'TAP_SELECT_OR_SWAP', index: 0 });
    expect(s1.selectedIndex).toBe(0);
    const s2 = sequenceEngine.reduce(s1, { type: 'TAP_SELECT_OR_SWAP', index: 2 });
    expect(s2.selectedIndex).toBeNull();
    expect(s2.order[0]).toBe(initA.order[2]);
    expect(s2.order[2]).toBe(initA.order[0]);
  });

  it('verifies all Unit 3.1 worked sequence answers pass and pre-scrambled debugging configs start invalid', () => {
    for (const mission of [m1, m2, m4]) {
      for (const task of mission.worksheet) {
        if (task.type !== 'reorder') continue;
        const cfg: SequenceConfig = {
          cards: task.cards,
          requiresBefore: task.requiresBefore,
          expectedOrder: task.expectedOrder,
          allowCycleRotation: task.allowCycleRotation,
          initialOrder: task.initialOrder,
        };
        const worked = sequenceEngine.evaluate(
          { order: task.workedOrder, selectedIndex: null, history: [] },
          cfg,
        );
        expect(worked.passed).toBe(true);

        if (task.initialOrder) {
          const initialCheck = sequenceEngine.evaluate(
            { order: task.initialOrder, selectedIndex: null, history: [] },
            cfg,
          );
          expect(initialCheck.passed).toBe(false);
        }

        if (task.replayVariant) {
          const rCfg: SequenceConfig = {
            cards: task.replayVariant.cards,
            requiresBefore: task.replayVariant.requiresBefore,
            expectedOrder: task.replayVariant.expectedOrder,
            allowCycleRotation: task.replayVariant.allowCycleRotation,
          };
          const rWorked = sequenceEngine.evaluate(
            { order: task.replayVariant.workedOrder, selectedIndex: null, history: [] },
            rCfg,
          );
          expect(rWorked.passed).toBe(true);
        }
      }
    }
  });
});

describe('gridEngine pure interpreter & collision fixtures', () => {
  const q2Task = m3.worksheet.find((t) => t.id === 'q2') as GridTaskConfig;
  const q3Task = m3.worksheet.find((t) => t.id === 'q3') as GridTaskConfig;

  it('detects obstacle collision at (1,0) when going right from (0,0)', () => {
    const run = runGridProgram(['right'], q2Task.grid);
    expect(run.status).toBe('hit-obstacle');
    expect(run.failedStepIndex).toBe(0);
    expect(run.position).toEqual({ x: 0, y: 0 });

    const evalRes = gridEngine.evaluate(
      { commands: ['right'], stepCursor: 1, history: [], hasRun: true },
      q2Task.grid,
    );
    expect(evalRes.passed).toBe(false);
    expect(evalRes.feedback.text).toContain('(1, 0)');
  });

  it('detects out-of-bounds movement and wins with down -> right -> right', () => {
    const oob = runGridProgram(['up'], q2Task.grid);
    expect(oob.status).toBe('out-of-bounds');

    const win = gridEngine.evaluate(
      { commands: ['down', 'right', 'right'], stepCursor: 3, history: [], hasRun: true },
      q2Task.grid,
    );
    expect(win.passed).toBe(true);
    expect(win.evidence.stepsUsed).toBe(3);
  });

  it('verifies independent 4x3 maze worked path, replay maze worked path, and maxSteps bound', () => {
    const mainWin = gridEngine.evaluate(
      { commands: q3Task.workedCommands, stepCursor: 0, history: [], hasRun: false },
      q3Task.grid,
    );
    expect(mainWin.passed).toBe(true);

    const replayWin = gridEngine.evaluate(
      {
        commands: q3Task.replayVariant!.workedCommands,
        stepCursor: 0,
        history: [],
        hasRun: false,
      },
      q3Task.replayVariant!.grid,
    );
    expect(replayWin.passed).toBe(true);

    let st = gridEngine.init(q2Task.grid, 1);
    for (let i = 0; i < 20; i += 1) {
      st = gridEngine.reduce(st, {
        type: 'ADD_COMMAND',
        direction: 'down',
        maxSteps: q2Task.grid.maxSteps,
      });
    }
    expect(st.commands.length).toBe(q2Task.grid.maxSteps);
  });
});

describe('Mission progress, stars, assisted replay upgrade, and Unit 3.1 skill stamp', () => {
  it('computes stars, assisted status, teacher review 3rd star, and Sequence Solver stamp', () => {
    const draft = createEmptyDraft(m1);
    draft.checks.q1 = { passed: true, assisted: false, feedback: 'ok', status: 'checked' };
    draft.checks.q2 = { passed: true, assisted: false, feedback: 'ok', status: 'checked' };
    draft.checks.q3 = { passed: true, assisted: true, feedback: 'ok', status: 'checked' };
    draft.checks.q4 = { passed: true, assisted: false, feedback: 'saved', status: 'review-pending' };
    draft.checks.q5 = { passed: true, assisted: false, feedback: 'saved', status: 'review-pending' };

    const p1 = computeMissionProgress(draft, m1);
    expect(p1.status).toBe('artifact-pending');
    expect(p1.stars).toBe(2);
    expect(p1.assisted).toBe(true);

    // Independent replay clears assisted flag; local teacher review unlocks 3rd star
    draft.replaySolvedIndependent.q3 = true;
    draft.teacherReviewed = true;
    const p2 = computeMissionProgress(draft, m1);
    expect(p2.status).toBe('reviewed');
    expect(p2.stars).toBe(3);
    expect(p2.assisted).toBe(false);

    // Completing all 4 Unit 3.1 missions earns Sequence Solver stamp
    const allU1Progress = {
      'G3-U1-M1': p2,
      'G3-U1-M2': p2,
      'G3-U1-M3': p2,
      'G3-U1-M4': p2,
    };
    const stamps = evaluateUnitStamps(allU1Progress);
    const u31 = stamps.find((s) => s.spec.unitId === '3.1');
    expect(u31?.earned).toBe(true);
    expect(u31?.spec.stampTitle).toBe('Sequence Solver');
  });
});
