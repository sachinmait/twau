import { describe, expect, it } from 'vitest';
import { getImplementedMissionIds, getMissionLessonConfig } from '@/data/missions/registry';
import { curriculum } from '@/features/curriculum/curriculum';
import {
  computeCleanedAuditSummary,
  evaluateDataClean,
  SAMPLE_AUDIT_ROWS,
  type CleanDecision,
} from '@/features/engines/dataClean/dataCleanEngine';
import { evaluateEcosystem } from '@/features/engines/ecosystem/ecosystemEngine';
import { evaluateEthics } from '@/features/engines/ethics/ethicsEngine';
import {
  clampMoisture,
  evaluateIrrigation,
  runIrrigationSimulation,
} from '@/features/engines/irrigation/irrigationEngine';
import {
  checkDisjointSplits,
  evaluateKnn,
  fitKnn,
  predictKnn,
} from '@/features/ml/knn';
import {
  FRUIT_SPECIMENS,
  MATERIAL_SPECIMENS,
  toLabeledVector,
} from '@/features/ml/localObjectDatasets';
import {
  ALL_FRUIT_TRAIN_IDS,
  evaluateClassifierLab,
  evaluateFairnessLab,
  runClassifierLabModel,
  runFairnessLabEvaluation,
  SAMPLE_CLASSIFIER_FIXTURE,
  SKEWED_FRUIT_TRAIN_IDS,
} from '@/features/ml/mlLabEvaluator';

describe('Phase 4: Grade 5 Full Coverage (13/13 missions, 45/59 cumulative)', () => {
  it('registers all 13 Grade 5 missions and 45 total missions across Grades 3–5', () => {
    const implemented = new Set(getImplementedMissionIds());
    const g5 = curriculum.grades.find((g) => g.grade === 5)!;
    const g5Missions = g5.units.flatMap((u) => u.missions);

    expect(g5Missions).toHaveLength(13);
    for (const m of g5Missions) {
      expect(implemented.has(m.id)).toBe(true);
      const cfg = getMissionLessonConfig(m.id);
      expect(cfg).not.toBeNull();
      expect(cfg!.worksheet.length).toBeGreaterThanOrEqual(4);
      expect(cfg!.teacher.offlineInstructions.length).toBeGreaterThan(0);
      expect(cfg!.completion.noTimeScore).toBe(true);
    }
    expect(implemented.size).toBeGreaterThanOrEqual(45);
  });

  it('preserves Grade 5 50/50 unplugged/plugged annual hour accounting (75h)', () => {
    const g5 = curriculum.grades.find((g) => g.grade === 5)!;
    expect(g5.annualHours).toBe(75);
    expect(g5.pluggedRatio).toBe(0.5);
    const totalPlugged = g5.units.reduce((s, u) => s + u.pluggedMinutes, 0);
    const totalUnplugged = g5.units.reduce((s, u) => s + u.unpluggedMinutes, 0);
    expect(totalPlugged).toBe(2250);
    expect(totalUnplugged).toBe(2250);
  });
});

describe('Phase 4: Real Browser-Local kNN Classifier & Datasets', () => {
  it('reproduces exact canonical content/sample-classifier.json fixture (k=3 -> 2/4 = 50%)', () => {
    const train = SAMPLE_CLASSIFIER_FIXTURE.train.map((r) => ({ ...r }));
    const test = SAMPLE_CLASSIFIER_FIXTURE.test.map((r) => ({ ...r }));
    const model = fitKnn(train, SAMPLE_CLASSIFIER_FIXTURE.k);
    const report = evaluateKnn(model, test);

    expect(report.disjointValid).toBe(true);
    expect(report.overlappingIds).toEqual([]);
    expect(report.predictions.map((p) => p.predictedLabel)).toEqual([
      'paper',
      'plastic',
      'plastic',
      'paper',
    ]);
    expect(report.correct).toBe(2);
    expect(report.total).toBe(4);
    expect(report.accuracyPercent).toBe(50);
    // Vote scores are explicit neighbor fractions, not calibrated probabilities
    expect(report.predictions[0]!.totalVotes).toBe(3);
  });

  it('detects train/test ID overlap and handles empty training sets gracefully', () => {
    const train = SAMPLE_CLASSIFIER_FIXTURE.train.map((r) => ({ ...r }));
    const leakingTest = [train[0]!, SAMPLE_CLASSIFIER_FIXTURE.test[0]!];
    const check = checkDisjointSplits(train, leakingTest);
    expect(check.disjointValid).toBe(false);
    expect(check.overlappingIds).toEqual(['p1']);

    const emptyModel = fitKnn([], 3);
    const pred = predictKnn(emptyModel, 'x1', [0.5, 0.5]);
    expect(pred.predictedLabel).toMatch(/Uncertain/i);
    expect(pred.voteScorePercent).toBe(0);
  });

  it('extracts real pixel features on authentic MATERIAL_SPECIMENS and classifies disjoint holdout accurately', () => {
    const allTrainIds = MATERIAL_SPECIMENS.filter((s) => s.split === 'train').map((s) => s.id);
    const { model, report } = runClassifierLabModel('material-objects', allTrainIds, 3);

    expect(report.disjointValid).toBe(true);
    expect(model.train).toHaveLength(10);
    expect(report.total).toBe(6);
    expect(report.accuracyPercent).toBeGreaterThanOrEqual(83);

    // Also verify bright-only vs full training works cleanly via evaluator
    const evalPass = evaluateClassifierLab(
      {
        selectedTrainIds: allTrainIds,
        k: 3,
        hasTrained: true,
        hasTested: true,
        selectedOptionId: 'a',
        failureNote: 'Dim items needed dim-shade training specimens.',
      },
      {
        datasetKind: 'material-objects',
        mode: 'train-test',
        defaultK: 3,
        defaultTrainIds: allTrainIds,
        minTrainPerClass: 3,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
        disclaimer: 'Local only',
      },
    );
    expect(evalPass.passed).toBe(true);
  });

  it('demonstrates genuine subgroup bias on skewed FRUIT_SPECIMENS and lifts >85% + holdout when balanced', () => {
    const skewedEval = runFairnessLabEvaluation(SKEWED_FRUIT_TRAIN_IDS, 3);
    expect(skewedEval.baselineReport.disjointValid).toBe(true);
    // Skewed baseline MUST have measurable error on underrepresented green-mango or shaded subgroups!
    const greenMangoBase = skewedEval.baselineReport.perGroup.find(
      (g) => g.group === 'green-mango',
    );
    expect(greenMangoBase).toBeDefined();
    expect(greenMangoBase!.errorRatePercent).toBeGreaterThan(0);
    expect(skewedEval.baselineReport.accuracyPercent).toBeLessThanOrEqual(85);

    // Now train with the diverse balanced training set (including Green Raw Mangoes & Shaded Apples)
    const balancedEval = runFairnessLabEvaluation(ALL_FRUIT_TRAIN_IDS, 3);
    expect(balancedEval.currentBenchmark.disjointValid).toBe(true);
    expect(balancedEval.currentHoldout.disjointValid).toBe(true);
    expect(balancedEval.currentBenchmark.accuracyPercent).toBeGreaterThan(85);
    expect(balancedEval.currentHoldout.accuracyPercent).toBeGreaterThanOrEqual(75);

    // Ensure all 3 splits in FRUIT_SPECIMENS (train, test, holdout) are mutually disjoint
    const tr = FRUIT_SPECIMENS.filter((s) => s.split === 'train').map(toLabeledVector);
    const te = FRUIT_SPECIMENS.filter((s) => s.split === 'test').map(toLabeledVector);
    const ho = FRUIT_SPECIMENS.filter((s) => s.split === 'holdout').map(toLabeledVector);
    expect(checkDisjointSplits(tr, te).disjointValid).toBe(true);
    expect(checkDisjointSplits(tr, ho).disjointValid).toBe(true);
    expect(checkDisjointSplits(te, ho).disjointValid).toBe(true);

    // Debias challenge evaluator requires BOTH >85% benchmark AND fresh holdout run
    const missingHoldout = evaluateFairnessLab(
      {
        selectedTrainIds: ALL_FRUIT_TRAIN_IDS,
        k: 3,
        hasEvaluatedBaseline: true,
        hasEvaluatedCurrent: true,
        hasEvaluatedHoldout: false,
        selectedOptionId: 'a',
        limitationNote: '',
      },
      {
        mode: 'debias-challenge',
        defaultK: 3,
        goalAccuracyPercent: 85,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
        disclaimer: 'Goal not guarantee',
      },
    );
    expect(missingHoldout.passed).toBe(false);

    const fullPass = evaluateFairnessLab(
      {
        selectedTrainIds: ALL_FRUIT_TRAIN_IDS,
        k: 3,
        hasEvaluatedBaseline: true,
        hasEvaluatedCurrent: true,
        hasEvaluatedHoldout: true,
        selectedOptionId: 'a',
        limitationNote: 'Green apples not trained.',
      },
      {
        mode: 'debias-challenge',
        defaultK: 3,
        goalAccuracyPercent: 85,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
        disclaimer: 'Goal not guarantee',
      },
    );
    expect(fullPass.passed).toBe(true);
  });
});

describe('Phase 4: Ecosystem, Irrigation Boundary, Data Cleaning & Ethics Engines', () => {
  it('enforces exact strict threshold boundary (29 ON vs 30 OFF at threshold 30) and clamping 0..100', () => {
    expect(clampMoisture(-15)).toBe(0);
    expect(clampMoisture(120)).toBe(100);

    const sim29 = runIrrigationSimulation({
      initialMoisture: 29,
      threshold: 30,
      evaporationPerStep: 6,
      rainPerStep: 0,
      pumpGainPerStep: 18,
      steps: 6,
    });
    expect(sim29.logs[0]!.pumpOn).toBe(true);
    expect(sim29.logs[0]!.waterUsedLiters).toBe(2);

    const sim30 = runIrrigationSimulation({
      initialMoisture: 30,
      threshold: 30,
      evaporationPerStep: 6,
      rainPerStep: 0,
      pumpGainPerStep: 18,
      steps: 6,
    });
    expect(sim30.logs[0]!.pumpOn).toBe(false);
    expect(sim30.logs[0]!.waterUsedLiters).toBe(0);
    // Step 2 starts at 30 - 6 = 24 < 30 -> ON!
    expect(sim30.logs[1]!.moistureBefore).toBe(24);
    expect(sim30.logs[1]!.pumpOn).toBe(true);

    // Efficiency compare at threshold 32 -> 4 L, 8/8 healthy, 0 overwatered
    const simEfficient = runIrrigationSimulation({
      initialMoisture: 40,
      threshold: 32,
      evaporationPerStep: 6,
      rainPerStep: 0,
      pumpGainPerStep: 18,
      steps: 8,
    });
    expect(simEfficient.totalWaterLiters).toBe(4);
    expect(simEfficient.healthySteps).toBe(8);
    expect(simEfficient.overwateredSteps).toBe(0);

    const evalRes = evaluateIrrigation(
      {
        initialMoisture: 40,
        threshold: 32,
        testedBoundary29: false,
        testedBoundary30: false,
        selectedOptionId: 'a',
      },
      {
        mode: 'efficiency-compare',
        disclaimer: 'Educational simulation',
        fixedEvaporation: 6,
        fixedRain: 0,
        pumpGain: 18,
        steps: 8,
        minHealthySteps: 8,
        maxWaterLiters: 6,
        questionPrompt: 'Q',
        questionOptions: [{ id: 'a', text: 'A' }],
        expectedOptionId: 'a',
      },
    );
    expect(evalRes.passed).toBe(true);
  });

  it('audits content/sample-data.csv without mutating raw source rows and preserves Day 6 explainable extreme', () => {
    expect(SAMPLE_AUDIT_ROWS).toHaveLength(11);
    expect(SAMPLE_AUDIT_ROWS[2]!.fanMinutes).toBeNull(); // Row 3 (Day 3) missing
    expect(SAMPLE_AUDIT_ROWS[3]!.temperatureC).toBe(500); // Row 4 (Day 4) impossible
    expect(SAMPLE_AUDIT_ROWS[5]!.day).toBe(5); // Row 6 duplicate Day 5
    expect(SAMPLE_AUDIT_ROWS[6]!.temperatureC).toBe(35); // Row 7 (Day 6) explainable extreme

    const validDecisions: Record<number, CleanDecision> = {
      1: 'keep-valid',
      2: 'keep-valid',
      3: 'flag-missing',
      4: 'flag-impossible',
      5: 'keep-valid',
      6: 'remove-duplicate',
      7: 'keep-explainable-extreme',
      8: 'keep-valid',
      9: 'keep-valid',
      10: 'keep-valid',
      11: 'keep-valid',
    };
    const summary = computeCleanedAuditSummary(SAMPLE_AUDIT_ROWS, validDecisions);
    expect(summary.removedDuplicates).toBe(1);
    expect(summary.flaggedInvalidOrMissing).toBe(2);
    expect(summary.avgTempC).toBe(30.9);
    expect(summary.avgFanMinutes).toBe(148.3);

    const expectedDecisions: Record<number, CleanDecision[]> = {
      1: ['keep-valid'],
      2: ['keep-valid'],
      3: ['flag-missing'],
      4: ['flag-impossible'],
      5: ['keep-valid'],
      6: ['remove-duplicate'],
      7: ['keep-explainable-extreme'],
      8: ['keep-valid'],
      9: ['keep-valid'],
      10: ['keep-valid'],
      11: ['keep-valid'],
    };

    const ok = evaluateDataClean(
      { decisions: validDecisions, outlierReason: '35C is hot but realistic' },
      { expectedDecisions, validRangeNote: '10-50C' },
    );
    expect(ok.passed).toBe(true);

    // Reject blindly deleting Day 6
    const badDeleteExtreme = evaluateDataClean(
      {
        decisions: { ...validDecisions, 7: 'flag-impossible' },
        outlierReason: '',
      },
      { expectedDecisions, validRangeNote: '10-50C' },
    );
    expect(badDeleteExtreme.passed).toBe(false);
    expect(badDeleteExtreme.feedback.text).toMatch(/Explainable Extreme/i);
  });

  it('verifies ecosystem coordinates & food-chain energy direction and ethics safeguards', () => {
    const ecoCfg = {
      gridSize: 5,
      coordinateNote: 'Cartesian',
      actors: [
        { id: 'g', name: 'Grass', role: 'producer' as const, targetX: 0, targetY: 0 },
        { id: 'h', name: 'Hopper', role: 'primary' as const, targetX: 2, targetY: 1 },
      ],
      expectedEnergyChain: ['g', 'h'],
    };
    expect(
      evaluateEcosystem(
        { positions: { g: { x: 0, y: 0 }, h: { x: 2, y: 1 } }, energyOrder: ['h', 'g'] },
        ecoCfg,
      ).passed,
    ).toBe(false);
    expect(
      evaluateEcosystem(
        { positions: { g: { x: 0, y: 0 }, h: { x: 2, y: 1 } }, energyOrder: ['g', 'h'] },
        ecoCfg,
      ).passed,
    ).toBe(true);

    const ethRes = evaluateEthics(
      { s1: 'a' },
      {
        disclaimer: 'Fictional',
        scenarios: [
          {
            id: 's1',
            title: 'Voice Kiosk',
            description: 'Accent gap',
            options: [{ id: 'a', text: 'Diverse consented data + touch fallback' }],
            expectedOptionId: 'a',
            explanation: 'Inclusive',
          },
        ],
      },
    );
    expect(ethRes.passed).toBe(true);
  });
});
