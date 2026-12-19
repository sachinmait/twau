import type { EngineResult } from '@/features/engines/types';

export interface NeuralInputSpec {
  id: string;
  label: string;
  defaultValue: number; // 0 or 1
  defaultWeight: number; // integer -3..3
}

export interface NeuralComputation {
  weightedTerms: { id: string; label: string; x: number; w: number; product: number }[];
  weightedSum: number;
  bias: number;
  scoreWithBias: number;
  threshold: number;
  activated: boolean;
}

/**
 * Pure deterministic simplified single-layer + output neuron weighted-vote calculation.
 * Explicitly a mathematical teaching model — never biological sentience.
 */
export function computeWeightedVote(
  inputs: readonly { id: string; label: string; x: number; w: number }[],
  bias: number,
  threshold: number,
): NeuralComputation {
  const weightedTerms = inputs.map((item) => ({
    ...item,
    product: Number((item.x * item.w).toFixed(2)),
  }));
  const weightedSum = Number(
    weightedTerms.reduce((acc, t) => acc + t.product, 0).toFixed(2),
  );
  const scoreWithBias = Number((weightedSum + bias).toFixed(2));
  const activated = scoreWithBias >= threshold;

  return {
    weightedTerms,
    weightedSum,
    bias,
    scoreWithBias,
    threshold,
    activated,
  };
}

export interface NeuralConfig {
  disclaimer: string;
  outputPositiveLabel: string;
  outputNegativeLabel: string;
  inputs: NeuralInputSpec[];
  bias: number;
  threshold: number;
  /** Optional target state learner must achieve by tuning weights/inputs */
  targetActivated?: boolean;
  minWeightChanged?: boolean;
  questionPrompt: string;
  questionOptions: { id: string; text: string }[];
  expectedOptionId: string;
}

export interface NeuralAnswer {
  values: Record<string, number>;
  weights: Record<string, number>;
  weightAdjusted: boolean;
  selectedOptionId: string | null;
}

export function evaluateNeural(answer: NeuralAnswer, config: NeuralConfig): EngineResult {
  const items = config.inputs.map((inp) => ({
    id: inp.id,
    label: inp.label,
    x: answer.values[inp.id] ?? inp.defaultValue,
    w: answer.weights[inp.id] ?? inp.defaultWeight,
  }));
  const comp = computeWeightedVote(items, config.bias, config.threshold);

  if (config.minWeightChanged && !answer.weightAdjusted) {
    return {
      objectiveChecks: { adjustedWeights: false, conceptCorrect: false },
      feedback: {
        text: 'Adjust at least one feature weight slider to observe how weights change the weighted sum and output vote!',
        tone: 'warn',
      },
      evidence: { weightedSum: comp.weightedSum, scoreWithBias: comp.scoreWithBias },
      passed: false,
    };
  }

  if (config.targetActivated !== undefined && comp.activated !== config.targetActivated) {
    return {
      objectiveChecks: { targetReached: false, conceptCorrect: false },
      feedback: {
        text: `Current score (${comp.scoreWithBias}) gives "${
          comp.activated ? config.outputPositiveLabel : config.outputNegativeLabel
        }" (threshold ${config.threshold}). Adjust the weights or inputs so the output becomes "${
          config.targetActivated ? config.outputPositiveLabel : config.outputNegativeLabel
        }"!`,
        tone: 'warn',
      },
      evidence: { scoreWithBias: comp.scoreWithBias, activated: comp.activated },
      passed: false,
    };
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { targetReached: true, conceptCorrect: false },
      feedback: {
        text: 'Your weighted-vote math is active! Now verify the concept question below using the exact sum shown.',
        tone: 'warn',
      },
      evidence: { scoreWithBias: comp.scoreWithBias, activated: comp.activated },
      passed: false,
    };
  }

  return {
    objectiveChecks: { targetReached: true, conceptCorrect: true },
    feedback: {
      text: `Weighted sum verified! Σ(x·w) = ${comp.weightedSum}, plus bias (${comp.bias}) = ${comp.scoreWithBias} vs threshold ${comp.threshold} → ${
        comp.activated ? config.outputPositiveLabel : config.outputNegativeLabel
      }.`,
      tone: 'ok',
    },
    evidence: {
      weightedSum: comp.weightedSum,
      scoreWithBias: comp.scoreWithBias,
      activated: comp.activated,
    },
    passed: true,
  };
}
