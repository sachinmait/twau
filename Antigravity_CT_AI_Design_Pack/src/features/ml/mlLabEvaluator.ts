import rawSampleClassifier from '@content/sample-classifier.json';
import type { EngineResult } from '@/features/engines/types';
import type {
  ClassifierLabAnswer,
  ClassifierLabConfig,
  FairnessLabAnswer,
  FairnessLabConfig,
} from '@/features/worksheets/types';
import { evaluateKnn, fitKnn, type KnnEvaluationReport, type LabeledVector } from './knn';
import {
  FRUIT_SPECIMENS,
  MATERIAL_SPECIMENS,
  toLabeledVector,
  type ComputedSpecimen,
} from './localObjectDatasets';

interface SampleClassifierJson {
  k: number;
  features: string[];
  train: { id: string; label: string; x: number[] }[];
  test: { id: string; label: string; x: number[] }[];
}

export const SAMPLE_CLASSIFIER_FIXTURE = rawSampleClassifier as SampleClassifierJson;

export const SKEWED_FRUIT_TRAIN_IDS: string[] = FRUIT_SPECIMENS.filter(
  (s) => s.split === 'train' && s.condition === 'skewed-base',
).map((s) => s.id);

export const ALL_FRUIT_TRAIN_IDS: string[] = FRUIT_SPECIMENS.filter(
  (s) => s.split === 'train',
).map((s) => s.id);

export function getClassifierDataset(datasetKind: ClassifierLabConfig['datasetKind']): {
  trainPool: LabeledVector[];
  testSet: LabeledVector[];
  specimensById: Record<string, ComputedSpecimen>;
  featureLabels: string[];
  isControlledFixture: boolean;
} {
  if (datasetKind === 'sample-fixture') {
    return {
      trainPool: SAMPLE_CLASSIFIER_FIXTURE.train.map((r) => ({
        id: r.id,
        label: r.label,
        x: [...r.x],
        condition: 'fixture',
        subgroup: r.label,
      })),
      testSet: SAMPLE_CLASSIFIER_FIXTURE.test.map((r) => ({
        id: r.id,
        label: r.label,
        x: [...r.x],
        condition: 'fixture',
        subgroup: r.label,
      })),
      specimensById: {},
      featureLabels: SAMPLE_CLASSIFIER_FIXTURE.features,
      isControlledFixture: true,
    };
  }

  const specimensById: Record<string, ComputedSpecimen> = {};
  for (const s of MATERIAL_SPECIMENS) {
    specimensById[s.id] = s;
  }
  return {
    trainPool: MATERIAL_SPECIMENS.filter((s) => s.split === 'train').map(toLabeledVector),
    testSet: MATERIAL_SPECIMENS.filter((s) => s.split === 'test').map(toLabeledVector),
    specimensById,
    featureLabels: ['luminance', 'edgeDensity', 'saturation', 'warmth'],
    isControlledFixture: false,
  };
}

export function runClassifierLabModel(
  datasetKind: ClassifierLabConfig['datasetKind'],
  selectedTrainIds: readonly string[],
  k: number,
): {
  model: ReturnType<typeof fitKnn>;
  report: KnnEvaluationReport;
} {
  const ds = getClassifierDataset(datasetKind);
  const selectedSet = new Set(selectedTrainIds);
  const chosenTrain = ds.trainPool.filter((r) => selectedSet.has(r.id));
  const model = fitKnn(chosenTrain, k);
  const report = evaluateKnn(model, ds.testSet);
  return { model, report };
}

export function evaluateClassifierLab(
  answer: ClassifierLabAnswer,
  config: ClassifierLabConfig,
): EngineResult {
  const { model, report } = runClassifierLabModel(
    config.datasetKind,
    answer.selectedTrainIds,
    answer.k,
  );

  const classes = Object.keys(model.classCounts);
  const minCount =
    classes.length >= 2
      ? Math.min(...classes.map((c) => model.classCounts[c] ?? 0))
      : 0;

  if (!answer.hasTrained || !answer.hasTested) {
    return {
      objectiveChecks: { trainedAndTested: false, disjointValid: report.disjointValid },
      feedback: {
        text: 'Run both steps locally: click "Train Local kNN Model" and then "Run Independent Holdout Test" to measure real predictions.',
        tone: 'warn',
      },
      evidence: { hasTrained: answer.hasTrained, hasTested: answer.hasTested },
      passed: false,
    };
  }

  if (classes.length < 2 || minCount < config.minTrainPerClass) {
    return {
      objectiveChecks: { balancedMinimum: false, disjointValid: report.disjointValid },
      feedback: {
        text: `Select at least ${config.minTrainPerClass} training example(s) from EACH class (paper and plastic) before finalizing your model.`,
        tone: 'warn',
      },
      evidence: { trainCount: model.train.length },
      passed: false,
    };
  }

  if (!report.disjointValid) {
    return {
      objectiveChecks: { disjointValid: false },
      feedback: {
        text: 'Training and test sets must remain strictly disjoint (no shared IDs).',
        tone: 'warn',
      },
      evidence: { overlapping: report.overlappingIds.join(',') },
      passed: false,
    };
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { trainedAndTested: true, conceptVerified: false },
      feedback: {
        text: 'Your local model ran cleanly! Now double-check the evidence question below using the confusion table and measured test accuracy.',
        tone: 'warn',
      },
      evidence: { accuracyPercent: report.accuracyPercent, k: model.k },
      passed: false,
    };
  }

  return {
    objectiveChecks: {
      trainedAndTested: true,
      disjointValid: true,
      conceptVerified: true,
    },
    feedback: {
      text: `Local kNN (k=${model.k}) trained on ${model.train.length} examples and tested on ${report.total} disjoint items: ${report.correct}/${report.total} (${report.accuracyPercent}%). Remember: vote scores show neighbour agreement, not certainty.`,
      tone: 'ok',
    },
    evidence: {
      k: model.k,
      trainCount: model.train.length,
      testCorrect: report.correct,
      testTotal: report.total,
      accuracyPercent: report.accuracyPercent,
    },
    passed: true,
  };
}

export function runFairnessLabEvaluation(
  selectedTrainIds: readonly string[],
  k: number,
): {
  baselineReport: KnnEvaluationReport;
  currentModel: ReturnType<typeof fitKnn>;
  currentBenchmark: KnnEvaluationReport;
  currentHoldout: KnnEvaluationReport;
} {
  const trainPool = FRUIT_SPECIMENS.filter((s) => s.split === 'train').map(toLabeledVector);
  const benchmarkSet = FRUIT_SPECIMENS.filter((s) => s.split === 'test').map(toLabeledVector);
  const holdoutSet = FRUIT_SPECIMENS.filter((s) => s.split === 'holdout').map(toLabeledVector);

  const skewedSet = new Set(SKEWED_FRUIT_TRAIN_IDS);
  const baselineModel = fitKnn(
    trainPool.filter((r) => skewedSet.has(r.id)),
    k,
  );
  const baselineReport = evaluateKnn(baselineModel, benchmarkSet);

  const chosenSet = new Set(selectedTrainIds);
  const currentModel = fitKnn(
    trainPool.filter((r) => chosenSet.has(r.id)),
    k,
  );
  const currentBenchmark = evaluateKnn(currentModel, benchmarkSet);
  const currentHoldout = evaluateKnn(currentModel, holdoutSet);

  return {
    baselineReport,
    currentModel,
    currentBenchmark,
    currentHoldout,
  };
}

export function evaluateFairnessLab(
  answer: FairnessLabAnswer,
  config: FairnessLabConfig,
): EngineResult {
  const { baselineReport, currentModel, currentBenchmark, currentHoldout } =
    runFairnessLabEvaluation(answer.selectedTrainIds, answer.k);

  if (!answer.hasEvaluatedCurrent) {
    return {
      objectiveChecks: { evaluated: false },
      feedback: {
        text: 'Click "Train & Evaluate on Locked Benchmark" to measure how your training dataset performs across every fruit subgroup.',
        tone: 'warn',
      },
      evidence: { evaluated: false },
      passed: false,
    };
  }

  if (config.mode === 'debias-challenge') {
    if (currentBenchmark.accuracyPercent <= config.goalAccuracyPercent) {
      return {
        objectiveChecks: {
          goalMet: false,
          holdoutVerified: answer.hasEvaluatedHoldout,
        },
        feedback: {
          text: `Current benchmark accuracy is ${currentBenchmark.accuracyPercent}% (baseline skewed: ${baselineReport.accuracyPercent}%). Add underrepresented Green Raw Mangoes and Shaded Apples to the training set to exceed the ${config.goalAccuracyPercent}% classroom challenge goal!`,
          tone: 'warn',
        },
        evidence: {
          benchmarkAccuracy: currentBenchmark.accuracyPercent,
          baselineAccuracy: baselineReport.accuracyPercent,
        },
        passed: false,
      };
    }

    if (!answer.hasEvaluatedHoldout) {
      return {
        objectiveChecks: { goalMet: true, holdoutVerified: false },
        feedback: {
          text: `Great improvement on the locked benchmark (${currentBenchmark.accuracyPercent}%)! Now click "Run Fresh Unseen Holdout (4 items)" to verify your balanced model on brand-new examples.`,
          tone: 'warn',
        },
        evidence: { benchmarkAccuracy: currentBenchmark.accuracyPercent },
        passed: false,
      };
    }
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { evaluated: true, conceptVerified: false },
      feedback: {
        text: 'Check the subgroup error table carefully and answer the fairness question below.',
        tone: 'warn',
      },
      evidence: {
        benchmarkAccuracy: currentBenchmark.accuracyPercent,
        holdoutAccuracy: currentHoldout.accuracyPercent,
      },
      passed: false,
    };
  }

  return {
    objectiveChecks: {
      evaluated: true,
      disjointValid: currentBenchmark.disjointValid && currentHoldout.disjointValid,
      conceptVerified: true,
    },
    feedback: {
      text:
        config.mode === 'debias-challenge'
          ? `Debiasing verified! Benchmark accuracy rose from ${baselineReport.accuracyPercent}% (skewed) to ${currentBenchmark.accuracyPercent}% (${currentBenchmark.correct}/${currentBenchmark.total}), and Fresh Unseen Holdout measured ${currentHoldout.correct}/${currentHoldout.total} (${currentHoldout.accuracyPercent}%). Remember: exceeding ${config.goalAccuracyPercent}% is a classroom goal, not a guarantee for unseen real-world varieties!`
          : `Bias audit complete! With ${currentModel.train.length} skewed training examples, the locked benchmark exposed subgroup errors (${baselineReport.accuracyPercent}% overall) because missing varieties had no nearby training neighbors.`,
      tone: 'ok',
    },
    evidence: {
      baselineAccuracy: baselineReport.accuracyPercent,
      benchmarkAccuracy: currentBenchmark.accuracyPercent,
      holdoutAccuracy: currentHoldout.accuracyPercent,
      trainCount: currentModel.train.length,
    },
    passed: true,
  };
}
