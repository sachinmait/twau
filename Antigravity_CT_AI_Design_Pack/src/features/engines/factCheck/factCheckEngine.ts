import type { EngineResult } from '@/features/engines/types';

export type FactVerdict = 'supported' | 'contradicted' | 'insufficient-evidence';

export interface SourceCard {
  id: string;
  title: string;
  origin: string;
  excerpt: string;
}

export interface FactClaimSpec {
  id: string;
  claimText: string;
  contextTag: string;
  expectedVerdict: FactVerdict;
  /** Which source IDs support/contradict the claim (or empty/none when insufficient) */
  expectedSourceId: string;
  explanation: string;
}

export interface FactCheckConfig {
  disclaimer: string;
  sources: SourceCard[];
  claims: FactClaimSpec[];
}

export interface FactCheckAnswer {
  verdicts: Record<string, FactVerdict>;
  citedSources: Record<string, string>;
}

export function evaluateFactCheck(
  answer: FactCheckAnswer,
  config: FactCheckConfig,
): EngineResult {
  for (const claim of config.claims) {
    const verdict = answer.verdicts[claim.id];
    const cited = answer.citedSources[claim.id];

    if (!verdict || !cited) {
      return {
        objectiveChecks: { allAudited: false, citationsAccurate: false },
        feedback: {
          text: `Choose both a verdict and a source citation for "${claim.contextTag}" before verifying.`,
          tone: 'warn',
        },
        evidence: { missingClaim: claim.id },
        passed: false,
      };
    }

    if (verdict !== claim.expectedVerdict) {
      return {
        objectiveChecks: { allAudited: true, citationsAccurate: false },
        feedback: {
          text: `Re-check "${claim.contextTag}": ${claim.explanation}`,
          tone: 'warn',
        },
        evidence: { wrongVerdict: claim.id },
        passed: false,
      };
    }

    if (cited !== claim.expectedSourceId) {
      return {
        objectiveChecks: { allAudited: true, citationsAccurate: false },
        feedback: {
          text: `Your verdict for "${claim.contextTag}" is right, but match the exact source card that proves it (or "No matching verified source" if evidence is insufficient).`,
          tone: 'warn',
        },
        evidence: { wrongCitation: claim.id },
        passed: false,
      };
    }
  }

  return {
    objectiveChecks: { allAudited: true, citationsAccurate: true },
    feedback: {
      text: `All ${config.claims.length} claims verified against local reviewed sources! Distinguishing Supported, Contradicted, and Insufficient Evidence protects you from AI hallucinations.`,
      tone: 'ok',
    },
    evidence: { auditedClaims: config.claims.length },
    passed: true,
  };
}
