import { createPrng } from '@/features/engines/prng';
import type { EngineResult } from '@/features/engines/types';

export interface NextWordCandidate {
  word: string;
  count: number;
  probabilityPercent: number;
}

export interface BigramTable {
  /** key = lowercase context word -> sorted list of candidates */
  transitions: Record<string, NextWordCandidate[]>;
}

/**
 * Builds an exact corpus-derived next-word frequency table.
 * Explicitly a simplified word-frequency teaching model — NOT a full LLM and NOT conscious.
 */
export function buildBigramTable(sentences: readonly string[]): BigramTable {
  const rawCounts: Record<string, Record<string, number>> = {};

  for (const line of sentences) {
    const words = line
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);

    for (let i = 0; i < words.length - 1; i += 1) {
      const curr = words[i]!;
      const next = words[i + 1]!;
      if (!rawCounts[curr]) rawCounts[curr] = {};
      rawCounts[curr]![next] = (rawCounts[curr]![next] ?? 0) + 1;
    }
  }

  const transitions: Record<string, NextWordCandidate[]> = {};
  for (const [ctx, nextMap] of Object.entries(rawCounts)) {
    const total = Object.values(nextMap).reduce((s, n) => s + n, 0);
    transitions[ctx] = Object.entries(nextMap)
      .map(([word, count]) => ({
        word,
        count,
        probabilityPercent: Math.round((count / Math.max(1, total)) * 100),
      }))
      .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
  }

  return { transitions };
}

/**
 * Deterministic seeded sampling from a corpus-derived candidate frequency list.
 */
export function sampleNextWord(
  candidates: readonly NextWordCandidate[],
  seed: number,
): NextWordCandidate | null {
  if (candidates.length === 0) return null;
  const total = candidates.reduce((s, c) => s + c.count, 0);
  if (total <= 0) return candidates[0]!;
  const rng = createPrng(seed);
  const pick = rng() * total;
  let cumulative = 0;
  for (const c of candidates) {
    cumulative += c.count;
    if (pick < cumulative) return c;
  }
  return candidates[candidates.length - 1]!;
}

export interface TextPredictConfig {
  disclaimer: string;
  corpusSentences: string[];
  focusWord: string;
  expectedTopWord: string;
  expectedTopPercent: number;
  questionPrompt: string;
  questionOptions: { id: string; text: string }[];
  expectedOptionId: string;
}

export interface TextPredictAnswer {
  selectedContext: string;
  sampleSeed: number;
  sampledHistory: string[];
  selectedOptionId: string | null;
}

export function evaluateTextPredict(
  answer: TextPredictAnswer,
  config: TextPredictConfig,
): EngineResult {
  const table = buildBigramTable(config.corpusSentences);
  const focusList = table.transitions[config.focusWord.toLowerCase()] ?? [];
  const top = focusList[0];

  if (answer.sampledHistory.length < 2) {
    return {
      objectiveChecks: { sampledMultiple: false, conceptCorrect: false },
      feedback: {
        text: `Click "Sample Next Word (Seeded)" at least 2 times to see how frequency probabilities choose likely—and occasionally rarer—continuations!`,
        tone: 'warn',
      },
      evidence: { samples: answer.sampledHistory.length },
      passed: false,
    };
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { sampledMultiple: true, conceptCorrect: false },
      feedback: {
        text: `Check the exact frequency table for "${config.focusWord}": "${top?.word}" appears ${top?.count} times (${top?.probabilityPercent}%), showing statistical pattern continuation—not factual knowledge.`,
        tone: 'warn',
      },
      evidence: { topWord: top?.word ?? '', topPercent: top?.probabilityPercent ?? 0 },
      passed: false,
    };
  }

  return {
    objectiveChecks: { sampledMultiple: true, conceptCorrect: true },
    feedback: {
      text: `Next-word frequency model verified! After "${config.focusWord}", "${top?.word}" holds ${top?.probabilityPercent}% probability from corpus counts. Even huge language models predict plausible next tokens—not verified truth!`,
      tone: 'ok',
    },
    evidence: {
      topWord: top?.word ?? '',
      topPercent: top?.probabilityPercent ?? 0,
      samplesRun: answer.sampledHistory.length,
    },
    passed: true,
  };
}
