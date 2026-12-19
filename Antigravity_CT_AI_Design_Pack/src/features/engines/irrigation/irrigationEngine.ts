import type { EngineResult } from '@/features/engines/types';

export interface IrrigationParams {
  initialMoisture: number; // 0..100
  threshold: number;       // AUTO turns ON strictly when moisture < threshold (false at ==)
  evaporationPerStep: number;
  rainPerStep: number;
  pumpGainPerStep: number;
  steps: number;
}

export interface IrrigationStepLog {
  step: number;
  moistureBefore: number;
  pumpOn: boolean;
  waterUsedLiters: number;
  moistureAfter: number;
  plantState: 'dry-stress' | 'healthy' | 'overwatered';
}

export interface IrrigationSimResult {
  logs: IrrigationStepLog[];
  finalMoisture: number;
  totalWaterLiters: number;
  healthySteps: number;
  drySteps: number;
  overwateredSteps: number;
}

export function clampMoisture(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Pure deterministic drip-irrigation state machine.
 * Explicit strict threshold: AUTO turns ON only when moisture < threshold (NOT when moisture === threshold).
 */
export function runIrrigationSimulation(params: IrrigationParams): IrrigationSimResult {
  const safeSteps = Math.max(1, Math.min(24, Math.floor(params.steps)));
  let moisture = clampMoisture(params.initialMoisture);
  let totalWaterLiters = 0;
  let healthySteps = 0;
  let drySteps = 0;
  let overwateredSteps = 0;
  const logs: IrrigationStepLog[] = [];

  for (let s = 1; s <= safeSteps; s += 1) {
    const moistureBefore = moisture;
    // Strict inequality: at threshold 30, moisture=29 -> ON; moisture=30 -> OFF!
    const pumpOn = moistureBefore < params.threshold;
    const waterUsedLiters = pumpOn ? 2 : 0;
    totalWaterLiters += waterUsedLiters;

    const delta =
      params.rainPerStep - params.evaporationPerStep + (pumpOn ? params.pumpGainPerStep : 0);
    moisture = clampMoisture(moistureBefore + delta);

    let plantState: IrrigationStepLog['plantState'] = 'healthy';
    if (moisture < 25) {
      plantState = 'dry-stress';
      drySteps += 1;
    } else if (moisture > 75) {
      plantState = 'overwatered';
      overwateredSteps += 1;
    } else {
      healthySteps += 1;
    }

    logs.push({
      step: s,
      moistureBefore,
      pumpOn,
      waterUsedLiters,
      moistureAfter: moisture,
      plantState,
    });
  }

  return {
    logs,
    finalMoisture: moisture,
    totalWaterLiters,
    healthySteps,
    drySteps,
    overwateredSteps,
  };
}

export interface IrrigationConfig {
  mode: 'threshold-lab' | 'efficiency-compare';
  disclaimer: string;
  fixedEvaporation: number;
  fixedRain: number;
  pumpGain: number;
  steps: number;
  /** For threshold-lab: verify learner observes 29 ON vs 30 OFF */
  targetThreshold?: number;
  /** For efficiency-compare: keep plant healthy >= minHealthySteps while using <= maxWaterLiters */
  minHealthySteps?: number;
  maxWaterLiters?: number;
  questionPrompt: string;
  questionOptions: { id: string; text: string }[];
  expectedOptionId: string;
}

export interface IrrigationAnswer {
  initialMoisture: number;
  threshold: number;
  testedBoundary29: boolean;
  testedBoundary30: boolean;
  selectedOptionId: string | null;
}

export function evaluateIrrigation(
  answer: IrrigationAnswer,
  config: IrrigationConfig,
): EngineResult {
  const sim = runIrrigationSimulation({
    initialMoisture: answer.initialMoisture,
    threshold: answer.threshold,
    evaporationPerStep: config.fixedEvaporation,
    rainPerStep: config.fixedRain,
    pumpGainPerStep: config.pumpGain,
    steps: config.steps,
  });

  if (config.mode === 'threshold-lab') {
    if (!answer.testedBoundary29 || !answer.testedBoundary30) {
      return {
        objectiveChecks: { testedBoundaries: false, conceptCorrect: false },
        feedback: {
          text: 'Test BOTH boundary values with threshold 30: run once at initial moisture = 29 (pump turns ON) and once at initial moisture = 30 (pump stays OFF)!',
          tone: 'warn',
        },
        evidence: {
          tested29: answer.testedBoundary29,
          tested30: answer.testedBoundary30,
        },
        passed: false,
      };
    }

    const ok = answer.selectedOptionId === config.expectedOptionId;
    if (!ok) {
      return {
        objectiveChecks: { testedBoundaries: true, conceptCorrect: false },
        feedback: {
          text: 'You tested both 29 and 30! Now check the rule question: remember 30 < 30 is FALSE, so AUTO watering turns ON at 29 and stays OFF at 30.',
          tone: 'warn',
        },
        evidence: { tested29: true, tested30: true },
        passed: false,
      };
    }

    return {
      objectiveChecks: { testedBoundaries: true, conceptCorrect: true },
      feedback: {
        text: 'Exact boundary verified! Because the condition is strictly soil_moisture < 30, 29 triggers watering ON while 30 stays OFF.',
        tone: 'ok',
      },
      evidence: { finalMoisture: sim.finalMoisture, totalWater: sim.totalWaterLiters },
      passed: true,
    };
  }

  // Efficiency comparison mode
  const minHealthy = config.minHealthySteps ?? config.steps;
  const maxWater = config.maxWaterLiters ?? 8;
  const efficient =
    sim.healthySteps >= minHealthy &&
    sim.totalWaterLiters <= maxWater &&
    sim.overwateredSteps === 0;

  if (!efficient) {
    return {
      objectiveChecks: { efficientSetting: false, conceptCorrect: false },
      feedback: {
        text: `Current setting used ${sim.totalWaterLiters} L water with ${sim.healthySteps}/${config.steps} healthy steps (${sim.drySteps} dry, ${sim.overwateredSteps} overwatered). Tune the threshold so healthy steps ≥ ${minHealthy} and total water ≤ ${maxWater} L!`,
        tone: 'warn',
      },
      evidence: { totalWater: sim.totalWaterLiters, healthySteps: sim.healthySteps },
      passed: false,
    };
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { efficientSetting: true, conceptCorrect: false },
      feedback: {
        text: 'Your threshold saved water while keeping the plant healthy! Now answer the comparison question below.',
        tone: 'warn',
      },
      evidence: { totalWater: sim.totalWaterLiters, healthySteps: sim.healthySteps },
      passed: false,
    };
  }

  return {
    objectiveChecks: { efficientSetting: true, conceptCorrect: true },
    feedback: {
      text: `Efficient simulated schedule achieved: ${sim.healthySteps}/${config.steps} healthy steps using only ${sim.totalWaterLiters} L of water!`,
      tone: 'ok',
    },
    evidence: { totalWater: sim.totalWaterLiters, healthySteps: sim.healthySteps },
    passed: true,
  };
}
