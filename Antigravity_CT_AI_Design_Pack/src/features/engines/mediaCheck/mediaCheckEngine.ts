import type { EngineResult } from '@/features/engines/types';

export interface MediaClue {
  id: string;
  label: string;
  isGenuineClue: boolean;
}

export interface MediaCase {
  id: string;
  title: string;
  fictionalTag: string;
  sceneKind: 'flying-elephant' | 'six-finger-poster' | 'school-rumor' | 'normal-looking-fake';
  caption: string;
  sourceInfo: string;
  clues: MediaClue[];
  verdictOptions: { id: string; text: string }[];
  expectedVerdictId: string;
  explanation: string;
}

export interface MediaCheckConfig {
  cases: MediaCase[];
  requireStopLookAskSteps?: boolean;
  feedback?: { correct?: string; incorrect?: string };
}

export interface MediaCaseAnswer {
  flaggedClueIds: string[];
  verdictId: string | null;
  stopChecked: boolean;
  lookChecked: boolean;
  askChecked: boolean;
}

export type MediaCheckAnswer = Record<string, MediaCaseAnswer>;

export function evaluateMediaCheck(
  answer: MediaCheckAnswer,
  config: MediaCheckConfig,
): EngineResult {
  let completed = 0;
  for (const c of config.cases) {
    const a = answer[c.id];
    if (!a || !a.verdictId) {
      return {
        objectiveChecks: { allReviewed: false, accurateVerification: false },
        feedback: {
          text: `Inspect "${c.title}" and select a verification decision before checking.`,
          tone: 'warn',
        },
        evidence: { completed, total: config.cases.length },
        passed: false,
      };
    }

    if (config.requireStopLookAskSteps && (!a.stopChecked || !a.lookChecked || !a.askChecked)) {
      return {
        objectiveChecks: { allReviewed: false, accurateVerification: false },
        feedback: {
          text: `Apply all three Stop, Look, and Ask verification checks on "${c.title}".`,
          tone: 'warn',
        },
        evidence: { completed, total: config.cases.length },
        passed: false,
      };
    }

    const expectedClues = c.clues.filter((cl) => cl.isGenuineClue).map((cl) => cl.id);
    const hasAtLeastOneRealClue =
      expectedClues.length === 0 ||
      expectedClues.some((id) => a.flaggedClueIds.includes(id));

    if (!hasAtLeastOneRealClue || a.verdictId !== c.expectedVerdictId) {
      return {
        objectiveChecks: { allReviewed: true, accurateVerification: false },
        feedback: {
          text: `Re-check "${c.title}": ${c.explanation}`,
          tone: 'warn',
        },
        evidence: { failedCase: c.id },
        passed: false,
      };
    }
    completed += 1;
  }

  return {
    objectiveChecks: { allReviewed: true, accurateVerification: true },
    feedback: {
      text:
        config.feedback?.correct ??
        'Great verification habits! Visual oddities are helpful clues—not proof—and checking the source with a trusted adult keeps you safe.',
      tone: 'ok',
    },
    evidence: { completed, total: config.cases.length },
    passed: true,
  };
}
