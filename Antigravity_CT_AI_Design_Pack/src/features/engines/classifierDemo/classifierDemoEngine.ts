import type { EngineResult } from '@/features/engines/types';

export interface QualityDemoCard {
  id: string;
  label: string;
  condition: 'clear' | 'dim' | 'blurry' | 'cropped';
  trueClass: string;
  /** Controlled simulation score for Grade 4 educational demonstration (explicitly labeled as simulation) */
  simulatedPrediction: string;
  simulatedScorePercent: number;
  note: string;
}

export interface DatasetCardOption {
  id: string;
  label: string;
  category: string;
  angle: 'front' | 'side' | 'top';
  lighting: 'bright' | 'shade';
  varietyTag: string;
}

export interface ClassifierDemoConfig {
  mode: 'quality-sim' | 'dataset-builder';
  simulationBanner: string;
  qualityCards?: QualityDemoCard[];
  questionPrompt?: string;
  questionOptions?: { id: string; text: string }[];
  expectedOptionId?: string;
  datasetOptions?: DatasetCardOption[];
  targetCount?: number;
  minAngles?: number;
  minLighting?: number;
  feedback?: { correct?: string; incorrect?: string };
}

export interface ClassifierDemoAnswer {
  inspectedIds?: string[];
  selectedOptionId?: string | null;
  selectedCardIds?: string[];
}

export function evaluateClassifierDemo(
  answer: ClassifierDemoAnswer,
  config: ClassifierDemoConfig,
): EngineResult {
  if (config.mode === 'quality-sim') {
    const inspected = answer.inspectedIds ?? [];
    const totalCards = config.qualityCards?.length ?? 0;
    if (inspected.length < Math.min(3, totalCards)) {
      return {
        objectiveChecks: { inspectedExamples: false, understoodUncertainty: false },
        feedback: {
          text: 'Inspect at least 3 clear and blurry/dim example cards first to compare the simulated prediction scores.',
          tone: 'warn',
        },
        evidence: { inspectedCount: inspected.length },
        passed: false,
      };
    }

    if (answer.selectedOptionId !== config.expectedOptionId) {
      return {
        objectiveChecks: { inspectedExamples: true, understoodUncertainty: false },
        feedback: {
          text:
            config.feedback?.incorrect ??
            'Look at how the simulated score drops or guesses wrong on blurry/dim cards—unclear inputs increase uncertainty and need better examples or human checking.',
          tone: 'warn',
        },
        evidence: { inspectedCount: inspected.length },
        passed: false,
      };
    }

    return {
      objectiveChecks: { inspectedExamples: true, understoodUncertainty: true },
      feedback: {
        text:
          config.feedback?.correct ??
          'Correct. Clear, well-framed examples produce steadier predictions, while blurry or dim inputs raise uncertainty and mistakes.',
        tone: 'ok',
      },
      evidence: { inspectedCount: inspected.length },
      passed: true,
    };
  }

  // Dataset builder mode (G4-U3-M4: Curate 15 diverse examples across angles & lighting)
  const chosenIds = answer.selectedCardIds ?? [];
  const chosen = (config.datasetOptions ?? []).filter((c) => chosenIds.includes(c.id));
  const target = config.targetCount ?? 15;
  const angles = new Set(chosen.map((c) => c.angle));
  const lightings = new Set(chosen.map((c) => c.lighting));

  if (chosen.length < target) {
    return {
      objectiveChecks: { metCount: false, metVariety: false },
      feedback: {
        text: `Select ${target} examples for your training dataset (currently ${chosen.length}/${target}). Include different angles and lighting!`,
        tone: 'warn',
      },
      evidence: { count: chosen.length, angles: angles.size, lightings: lightings.size },
      passed: false,
    };
  }

  const minAngles = config.minAngles ?? 3;
  const minLighting = config.minLighting ?? 2;
  if (angles.size < minAngles || lightings.size < minLighting) {
    return {
      objectiveChecks: { metCount: true, metVariety: false },
      feedback: {
        text: `You picked ${chosen.length} cards, but variety is missing (angles: ${angles.size}/${minAngles}, lighting: ${lightings.size}/${minLighting}). Swap in varied views and lighting so the learner generalizes better!`,
        tone: 'warn',
      },
      evidence: { count: chosen.length, angles: angles.size, lightings: lightings.size },
      passed: false,
    };
  }

  return {
    objectiveChecks: { metCount: true, metVariety: true },
    feedback: {
      text:
        config.feedback?.correct ??
        `Well-curated dataset of ${chosen.length} diverse examples covering ${angles.size} angles and ${lightings.size} lighting conditions!`,
      tone: 'ok',
    },
    evidence: { count: chosen.length, angles: angles.size, lightings: lightings.size },
    passed: true,
  };
}
