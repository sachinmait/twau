import type { EngineResult } from '@/features/engines/types';

export interface EthicsScenarioCard {
  id: string;
  title: string;
  description: string;
  options: { id: string; text: string }[];
  expectedOptionId: string;
  explanation: string;
}

export interface EthicsConfig {
  disclaimer: string;
  scenarios: EthicsScenarioCard[];
  feedback?: { correct?: string; incorrect?: string };
}

export type EthicsAnswer = Record<string, string>;

export function evaluateEthics(answer: EthicsAnswer, config: EthicsConfig): EngineResult {
  for (const sc of config.scenarios) {
    const picked = answer[sc.id];
    if (!picked) {
      return {
        objectiveChecks: { allEvaluated: false, responsibleChoices: false },
        feedback: {
          text: `Choose a safeguard or decision for "${sc.title}" before checking.`,
          tone: 'warn',
        },
        evidence: { missing: sc.id },
        passed: false,
      };
    }
    if (picked !== sc.expectedOptionId) {
      return {
        objectiveChecks: { allEvaluated: true, responsibleChoices: false },
        feedback: {
          text: `Re-evaluate "${sc.title}": ${sc.explanation}`,
          tone: 'warn',
        },
        evidence: { failed: sc.id },
        passed: false,
      };
    }
  }

  return {
    objectiveChecks: { allEvaluated: true, responsibleChoices: true },
    feedback: {
      text:
        config.feedback?.correct ??
        'Strong ethical reasoning! Inclusive data coverage and human-in-the-loop review protect users from unfair automated decisions.',
      tone: 'ok',
    },
    evidence: { scenariosChecked: config.scenarios.length },
    passed: true,
  };
}
