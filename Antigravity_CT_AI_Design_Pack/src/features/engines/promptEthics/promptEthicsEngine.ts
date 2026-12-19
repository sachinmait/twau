import type { EngineResult } from '@/features/engines/types';

export interface PromptElementOption {
  id: string;
  category: 'task' | 'context' | 'audience' | 'verify';
  label: string;
  isSpecific: boolean;
}

export interface HonestyCase {
  id: string;
  scenario: string;
  options: { id: string; text: string }[];
  expectedOptionId: string;
  explanation: string;
}

export interface PromptEthicsConfig {
  vaguePrompt: string;
  elements: PromptElementOption[];
  honestyCases: HonestyCase[];
  attributionPlaceholder: string;
}

export interface PromptEthicsAnswer {
  selectedElementIds: string[];
  honestyChoices: Record<string, string>;
  attributionNote: string;
}

export function evaluatePromptEthics(
  answer: PromptEthicsAnswer,
  config: PromptEthicsConfig,
): EngineResult {
  const chosenSet = new Set(answer.selectedElementIds);
  const chosenElements = config.elements.filter((e) => chosenSet.has(e.id));

  const requiredCategories: PromptElementOption['category'][] = [
    'task',
    'context',
    'audience',
    'verify',
  ];
  for (const cat of requiredCategories) {
    const hasSpecific = chosenElements.some((e) => e.category === cat && e.isSpecific);
    if (!hasSpecific) {
      return {
        objectiveChecks: { promptImproved: false, honestyVerified: false },
        feedback: {
          text: `Your revised prompt still needs a clear, specific "${cat}" ingredient (Task, Context, Audience, and Verification rule).`,
          tone: 'warn',
        },
        evidence: { missingCategory: cat },
        passed: false,
      };
    }
  }

  for (const hc of config.honestyCases) {
    const picked = answer.honestyChoices[hc.id];
    if (!picked) {
      return {
        objectiveChecks: { promptImproved: true, honestyVerified: false },
        feedback: {
          text: 'Select an academic honesty decision for every scenario below.',
          tone: 'warn',
        },
        evidence: { missingCase: hc.id },
        passed: false,
      };
    }
    if (picked !== hc.expectedOptionId) {
      return {
        objectiveChecks: { promptImproved: true, honestyVerified: false },
        feedback: {
          text: `Re-check your academic honesty choice: ${hc.explanation}`,
          tone: 'warn',
        },
        evidence: { failedCase: hc.id },
        passed: false,
      };
    }
  }

  if (answer.attributionNote.trim().length < 15) {
    return {
      objectiveChecks: { promptImproved: true, honestyVerified: true, attributionWritten: false },
      feedback: {
        text: 'Write a short, honest attribution line (at least 15 characters) explaining how you brainstormed and which verified source you checked.',
        tone: 'warn',
      },
      evidence: { attributionLen: answer.attributionNote.trim().length },
      passed: false,
    };
  }

  return {
    objectiveChecks: {
      promptImproved: true,
      honestyVerified: true,
      attributionWritten: true,
    },
    feedback: {
      text: 'Prompt craft & academic honesty verified! Specific instructions improve usefulness, and honest attribution + source verification keep your work genuinely yours.',
      tone: 'ok',
    },
    evidence: {
      selectedElements: chosenElements.length,
      casesPassed: config.honestyCases.length,
    },
    passed: true,
  };
}
