import { describe, expect, it } from 'vitest';
import { curriculum, getAllMissions } from '@/features/curriculum/curriculum';
import {
  getAllImplementedConfigs,
  getImplementedMissionIds,
  getMissionLessonConfig,
} from '@/data/missions/registry';
import { evaluateKnn, fitKnn, predictKnn, type LabeledVector } from '@/features/ml/knn';
import {
  FRUIT_SPECIMENS,
  MATERIAL_SPECIMENS,
  type ComputedSpecimen,
} from '@/features/ml/localObjectDatasets';
import { runGridProgram } from '@/features/engines/grid/gridEngine';
import { runIrrigationSimulation } from '@/features/engines/irrigation/irrigationEngine';
import {
  fitToyTextModel,
  predictToyText,
} from '@/features/engines/textClassifier/textClassifierEngine';
import { buildBigramTable } from '@/features/engines/textPredict/textPredictEngine';
import { computeWeightedVote } from '@/features/engines/neural/neuralEngine';
import { evaluateSequence } from '@/features/engines/sequence/sequenceEngine';
import { resolveWorkedExample } from '@/features/missions/WatchAndLearnCard';

function toVector(s: ComputedSpecimen): LabeledVector {
  return {
    id: s.id,
    label: s.label,
    x: [...s.x],
    condition: s.condition,
    subgroup: s.subgroup,
  };
}

describe('Phase 8 Independent QA — All 59 Missions & Simulation/ML Integrity', () => {
  it('covers every canonical mission (59/59) with complete 8-stage self-learning config & worksheets', () => {
    const canonicalMissions = getAllMissions();
    const registeredIds = new Set(getImplementedMissionIds());

    expect(curriculum.grades).toHaveLength(4);
    expect(canonicalMissions).toHaveLength(59);
    expect(registeredIds.size).toBe(59);

    for (const ctx of canonicalMissions) {
      const mId = ctx.mission.id;
      const cfg = getMissionLessonConfig(mId);
      expect(cfg, `Missing config for ${mId}`).not.toBeNull();
      expect(cfg!.missionId).toBe(mId);
      expect(cfg!.understand?.explanation.length).toBeGreaterThan(25);
      expect(cfg!.workedExample?.steps.length).toBeGreaterThanOrEqual(2);
      expect(cfg!.worksheet.length).toBeGreaterThanOrEqual(3);
      expect(cfg!.offline.checklist.length).toBeGreaterThanOrEqual(2);
      expect(cfg!.teacher.expectedSolutions.length).toBeGreaterThanOrEqual(1);
      expect(cfg!.teacher.misconceptions.length).toBeGreaterThanOrEqual(1);
      expect(cfg!.completion.noTimeScore).toBe(true);

      for (const taskId of cfg!.completion.objectiveTaskIds) {
        const task = cfg!.worksheet.find((t) => t.id === taskId);
        expect(task, `Missing objective task ${taskId} in ${mId}`).toBeDefined();
        const hasHelp =
          ('hint' in task! && Boolean(task.hint)) ||
          ('hintLadder' in task! && Boolean(task.hintLadder));
        expect(hasHelp).toBe(true);
      }
    }
  });

  it('uses the mission activity rather than generic template copy in worked examples', () => {
    for (const config of getAllImplementedConfigs()) {
      const grade = Number(config.missionId[1]) as 3 | 4 | 5 | 6;
      const worked = resolveWorkedExample(config, grade);
      const firstActivity = config.worksheet.find((task) => task.step === 'play') ?? config.worksheet[0]!;
      const copy = worked.steps.map((step) => `${step.label} ${step.detail} ${step.whyItWorks}`).join(' ');
      const hadGenericTemplate = config.workedExample?.steps.some((step) =>
        /Identify the goal|Knowing the exact target helps you choose|Checking the core principle|Observing what changes after each action/i.test(
          `${step.label} ${step.whyItWorks}`,
        ),
      );

      expect(worked.steps.length, config.missionId).toBeGreaterThanOrEqual(2);
      expect(worked.steps.every((step) => step.detail.trim() && step.whyItWorks.trim()), config.missionId).toBe(true);
      expect(copy, config.missionId).not.toMatch(
        /Identify the goal|Knowing the exact target helps you choose|Checking the core principle|Observing what changes after each action/i,
      );
      if (hadGenericTemplate) expect(copy, config.missionId).toContain(firstActivity.prompt);
    }
  });

  it('checks that every reusable sequence task has visible card labels and a solvable assessment', () => {
    const sequenceTasks = getAllImplementedConfigs().flatMap((config) =>
      config.worksheet.filter((task) => task.type === 'reorder'),
    );
    expect(sequenceTasks.length).toBeGreaterThan(0);

    for (const task of sequenceTasks) {
      expect(task.cards.length, `${task.id} has no cards`).toBeGreaterThan(0);
      for (const card of task.cards) {
        expect(card.text.trim(), `${task.id}/${card.id} has no visible text`).not.toBe('');
      }

      const solvedOrder = task.expectedOrder ?? task.workedOrder;
      expect(
        evaluateSequence(
          { order: solvedOrder, selectedIndex: null, history: [] },
          task,
        ).passed,
        `${task.id} solution should pass its evaluator`,
      ).toBe(true);
    }
  });

  it('proves Grade 5 local kNN computes real live predictions (not hardcoded) and enforces disjoint splits', () => {
    const train = MATERIAL_SPECIMENS.filter((s) => s.split === 'train').map(toVector);
    const test = MATERIAL_SPECIMENS.filter((s) => s.split === 'test' && s.condition === 'clear').map(toVector);

    expect(train.length).toBeGreaterThanOrEqual(6);
    expect(test.length).toBeGreaterThanOrEqual(4);

    // 1. Real evaluation on disjoint split
    const model = fitKnn(train, 3);
    const report = evaluateKnn(model, test);
    expect(report.disjointValid).toBe(true);
    expect(report.overlappingIds).toEqual([]);
    expect(report.total).toBe(test.length);
    expect(report.accuracyPercent).toBe(Math.round((report.correct / report.total) * 100));
    expect(report.accuracyPercent).toBeGreaterThanOrEqual(75);

    // 2. Flip all training labels -> predictions MUST invert dynamically (proves zero hardcoding!)
    const flippedTrain = train.map((ex) => ({
      ...ex,
      label: ex.label === 'Paper' ? 'Plastic' : 'Paper',
    }));
    const flippedModel = fitKnn(flippedTrain, 3);
    const firstTest = test[0]!;
    const predNormal = predictKnn(model, firstTest.id, firstTest.x);
    const predFlipped = predictKnn(flippedModel, firstTest.id, firstTest.x);
    expect(predFlipped.predictedLabel).not.toBe(predNormal.predictedLabel);

    // 3. Overlapping ID between train and test MUST be flagged explicitly
    const overlapReport = evaluateKnn(model, [train[0]!]);
    expect(overlapReport.disjointValid).toBe(false);
    expect(overlapReport.overlappingIds).toContain(train[0]!.id);

    // 4. Fruit fairness debiasing: balanced training measurably outperforms skewed training on unseen holdout
    const skewedTrain = FRUIT_SPECIMENS.filter(
      (s) => s.split === 'train' && s.subgroup !== 'green-mango' && s.subgroup !== 'shaded-apple',
    ).map(toVector);
    const balancedTrain = FRUIT_SPECIMENS.filter((s) => s.split === 'train').map(toVector);
    const freshHoldout = FRUIT_SPECIMENS.filter((s) => s.split === 'holdout').map(toVector);

    const skewedRes = evaluateKnn(fitKnn(skewedTrain, 3), freshHoldout);
    const balancedRes = evaluateKnn(fitKnn(balancedTrain, 3), freshHoldout);
    expect(balancedRes.disjointValid).toBe(true);
    expect(balancedRes.accuracyPercent).toBeGreaterThan(skewedRes.accuracyPercent);
  });

  it('proves Grade 6 Naive Bayes and Bigram Frequency models recompute dynamically from data', () => {
    const posTrain = [
      { id: 't1', text: 'helpful clear good', label: 'Positive' },
      { id: 't2', text: 'clear friendly guide', label: 'Positive' },
      { id: 't3', text: 'confusing broken bad', label: 'Negative' },
    ];
    const nb = fitToyTextModel(posTrain);
    const predA = predictToyText(nb, 'helpful clear');
    expect(predA.predictedLabel).toBe('Positive');

    // Flip corpus labels -> Naive Bayes prediction MUST invert dynamically
    const inverted = posTrain.map((r) => ({
      ...r,
      label: r.label === 'Positive' ? 'Negative' : 'Positive',
    }));
    const predB = predictToyText(fitToyTextModel(inverted), 'helpful clear');
    expect(predB.predictedLabel).toBe('Negative');

    // Bigram table recomputes exact corpus frequency shares dynamically
    const t1 = buildBigramTable(['the cat sat', 'the cat sat', 'the cat sat', 'the cat ran']);
    expect(t1.transitions.cat?.find((o) => o.word === 'sat')?.probabilityPercent).toBe(75);
    expect(t1.transitions.cat?.find((o) => o.word === 'ran')?.probabilityPercent).toBe(25);

    const t2 = buildBigramTable(['the cat ran', 'the cat ran', 'the cat ran', 'the cat sat']);
    expect(t2.transitions.cat?.find((o) => o.word === 'ran')?.probabilityPercent).toBe(75);
    expect(t2.transitions.cat?.find((o) => o.word === 'sat')?.probabilityPercent).toBe(25);
  });

  it('verifies core mathematical & safety boundary fixtures across Grades 3-6 engines', () => {
    // G3 Sequence alternate valid orders
    const seqConfig = {
      cards: [
        { id: 'glass', text: 'Get glass' },
        { id: 'water', text: 'Pour water' },
        { id: 'lemon', text: 'Add lemon' },
        { id: 'mix', text: 'Stir drink' },
      ],
      initialOrder: ['glass', 'water', 'lemon', 'mix'],
      requiresBefore: [
        ['glass', 'water'],
        ['water', 'mix'],
        ['lemon', 'mix'],
      ] as [string, string][],
    };
    expect(
      evaluateSequence(
        { order: ['glass', 'water', 'lemon', 'mix'], selectedIndex: null, history: [] },
        seqConfig,
      ).passed,
    ).toBe(true);
    expect(
      evaluateSequence(
        { order: ['glass', 'lemon', 'water', 'mix'], selectedIndex: null, history: [] },
        seqConfig,
      ).passed,
    ).toBe(true);
    expect(
      evaluateSequence(
        { order: ['water', 'glass', 'lemon', 'mix'], selectedIndex: null, history: [] },
        seqConfig,
      ).passed,
    ).toBe(false);

    // G3 Grid collision boundary
    const gridOut = runGridProgram(['right', 'right'], {
      width: 3,
      height: 3,
      start: { x: 0, y: 0 },
      goal: { x: 2, y: 0 },
      obstacles: [{ x: 1, y: 0 }],
      maxSteps: 6,
    });
    expect(gridOut.status).toBe('hit-obstacle');

    // G5 Irrigation strict < boundary (29 ON, 30 OFF at threshold 30)
    const irr29 = runIrrigationSimulation({
      threshold: 30,
      initialMoisture: 29,
      evaporationPerStep: 0,
      rainPerStep: 0,
      pumpGainPerStep: 10,
      steps: 1,
    });
    const irr30 = runIrrigationSimulation({
      threshold: 30,
      initialMoisture: 30,
      evaporationPerStep: 0,
      rainPerStep: 0,
      pumpGainPerStep: 10,
      steps: 1,
    });
    expect(irr29.logs[0]?.pumpOn).toBe(true);
    expect(irr30.logs[0]?.pumpOn).toBe(false);

    // G6 Neural arithmetic exact sum
    const nOut = computeWeightedVote(
      [
        { id: 'x1', label: 'A', x: 2, w: 3 },
        { id: 'x2', label: 'B', x: 1, w: -1 },
      ],
      0.5,
      5,
    );
    expect(nOut.scoreWithBias).toBeCloseTo(5.5, 5);
    expect(nOut.activated).toBe(true);
  });
});
