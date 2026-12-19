import type { EngineResult } from '@/features/engines/types';

export interface AnimalCard {
  id: string;
  name: string;
  trueLabel: string;
  features: {
    hasFeathers: boolean;
    canFly: boolean;
    laysEggs: boolean;
    hasBeak: boolean;
  };
}

export interface RuleOption {
  id: string;
  label: string;
  /** Feature key tested by the rigid rule */
  featureKey: keyof AnimalCard['features'];
}

export interface RuleVsExampleConfig {
  mode: 'rule-test' | 'example-learner';
  targetLabel: string;
  animals: AnimalCard[];
  testAnimals: AnimalCard[];
  rules?: RuleOption[];
  expectedBestRuleId?: string;
  minTrainingSelected?: number;
  feedback?: { correct?: string; incorrect?: string };
}

export interface RuleVsExampleAnswer {
  selectedRuleId?: string | null;
  selectedTrainIds?: string[];
  identifiedCounterexampleIds?: string[];
}

export function runRigidRule(
  featureKey: keyof AnimalCard['features'],
  animals: readonly AnimalCard[],
  targetLabel: string,
): { animal: AnimalCard; predicted: string; correct: boolean }[] {
  return animals.map((animal) => {
    const predicted = animal.features[featureKey] ? targetLabel : `Not ${targetLabel}`;
    return {
      animal,
      predicted,
      correct: predicted === animal.trueLabel,
    };
  });
}

/**
 * Deterministic attribute-similarity example learner (Hamming similarity over 4 boolean features,
 * deterministic tie-break by count then label). Transparent for Grade 4!
 */
export function predictByExamples(
  train: readonly AnimalCard[],
  item: AnimalCard,
): { predicted: string; matchScore: number; nearestName: string } {
  if (train.length === 0) {
    return { predicted: 'Uncertain (no examples)', matchScore: 0, nearestName: 'none' };
  }
  const keys: (keyof AnimalCard['features'])[] = ['hasFeathers', 'canFly', 'laysEggs', 'hasBeak'];
  const scored = train
    .map((ex) => {
      const matches = keys.filter((k) => ex.features[k] === item.features[k]).length;
      return { ex, matches };
    })
    .sort((a, b) => b.matches - a.matches || a.ex.id.localeCompare(b.ex.id));

  const topK = scored.slice(0, Math.min(3, scored.length));
  const counts = new Map<string, number>();
  for (const s of topK) {
    counts.set(s.ex.trueLabel, (counts.get(s.ex.trueLabel) ?? 0) + 1);
  }
  const winner = Array.from(counts.entries()).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]!;
  return {
    predicted: winner[0],
    matchScore: Math.round(((topK[0]?.matches ?? 0) / keys.length) * 100),
    nearestName: topK[0]?.ex.name ?? 'none',
  };
}

export function evaluateRuleVsExample(
  answer: RuleVsExampleAnswer,
  config: RuleVsExampleConfig,
): EngineResult {
  if (config.mode === 'rule-test') {
    const rule = config.rules?.find((r) => r.id === answer.selectedRuleId);
    if (!rule) {
      return {
        objectiveChecks: { ruleSelected: false, accurateRule: false },
        feedback: {
          text: 'Select a rule first and inspect how it classifies every animal (including exceptions!).',
          tone: 'warn',
        },
        evidence: { ruleSelected: false },
        passed: false,
      };
    }

    const results = runRigidRule(rule.featureKey, config.testAnimals, config.targetLabel);
    const correctCount = results.filter((r) => r.correct).length;
    const wrongNames = results.filter((r) => !r.correct).map((r) => r.animal.name);

    if (config.expectedBestRuleId && rule.id !== config.expectedBestRuleId) {
      return {
        objectiveChecks: { ruleSelected: true, accurateRule: false },
        feedback: {
          text: `The rule "${rule.label}" only got ${correctCount}/${results.length} right—it tripped on ${wrongNames.join(' and ')}! Try testing a better feature rule.`,
          tone: 'warn',
        },
        evidence: { correctCount, total: results.length, failedOn: wrongNames.join(', ') },
        passed: false,
      };
    }

    return {
      objectiveChecks: { ruleSelected: true, accurateRule: true },
      feedback: {
        text:
          config.feedback?.correct ??
          `Strong finding! "${rule.label}" classified ${correctCount}/${results.length} animals accurately, whereas "Can fly" failed on exceptions like Penguin and Bat.`,
        tone: 'ok',
      },
      evidence: { correctCount, total: results.length, selectedRule: rule.id },
      passed: true,
    };
  }

  // Example learner mode
  const selectedIds = answer.selectedTrainIds ?? [];
  const trainSet = config.animals.filter((a) => selectedIds.includes(a.id));
  const minNeeded = config.minTrainingSelected ?? 4;

  if (trainSet.length < minNeeded) {
    return {
      objectiveChecks: { enoughExamples: false, diverseClasses: false, testPassed: false },
      feedback: {
        text: `Select at least ${minNeeded} training example cards (including both ${config.targetLabel} and Not ${config.targetLabel}, plus exceptions!) before testing.`,
        tone: 'warn',
      },
      evidence: { trainCount: trainSet.length },
      passed: false,
    };
  }

  const classesPresent = new Set(trainSet.map((a) => a.trueLabel));
  if (classesPresent.size < 2) {
    return {
      objectiveChecks: { enoughExamples: true, diverseClasses: false, testPassed: false },
      feedback: {
        text: `Include examples from BOTH categories (${config.targetLabel} and Not ${config.targetLabel}) so the example learner can compare them.`,
        tone: 'warn',
      },
      evidence: { trainCount: trainSet.length, classes: classesPresent.size },
      passed: false,
    };
  }

  const testResults = config.testAnimals.map((item) => {
    const pred = predictByExamples(trainSet, item);
    return { item, ...pred, correct: pred.predicted === item.trueLabel };
  });
  const correctCount = testResults.filter((r) => r.correct).length;
  const threshold = Math.ceil(testResults.length * 0.75);

  if (correctCount < threshold) {
    const failed = testResults.find((r) => !r.correct);
    return {
      objectiveChecks: { enoughExamples: true, diverseClasses: true, testPassed: false },
      feedback: {
        text: `Your example learner scored ${correctCount}/${testResults.length} and missed "${failed?.item.name}". Add more varied examples (including flightless birds or flying mammals) and test again!`,
        tone: 'warn',
      },
      evidence: { correctCount, total: testResults.length },
      passed: false,
    };
  }

  return {
    objectiveChecks: { enoughExamples: true, diverseClasses: true, testPassed: true },
    feedback: {
      text:
        config.feedback?.correct ??
        `Diverse examples worked! Your example learner got ${correctCount}/${testResults.length} test animals right—showing how varied training examples beat rigid single rules.`,
      tone: 'ok',
    },
    evidence: { correctCount, total: testResults.length, trainCount: trainSet.length },
    passed: true,
  };
}
