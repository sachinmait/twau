import type { EngineResult } from '@/features/engines/types';

export interface TextExample {
  id: string;
  text: string;
  label: string;
  note?: string;
}

export interface ToyTextModel {
  classes: string[];
  classDocCounts: Record<string, number>;
  wordCounts: Record<string, Record<string, number>>;
  classTotalWords: Record<string, number>;
  vocabSize: number;
}

export function tokenizeSimple(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 2);
}

/**
 * Pure browser-local bag-of-words Naive Bayes (Laplace-smoothed) text classifier.
 * Transparent teaching model for Grade 6 Unit 6.1 — clearly shows how bag-of-words
 * counts isolated words and therefore struggles with negation or sarcasm!
 */
export function fitToyTextModel(train: readonly TextExample[]): ToyTextModel {
  const classDocCounts: Record<string, number> = {};
  const wordCounts: Record<string, Record<string, number>> = {};
  const classTotalWords: Record<string, number> = {};
  const vocab = new Set<string>();

  for (const ex of train) {
    classDocCounts[ex.label] = (classDocCounts[ex.label] ?? 0) + 1;
    if (!wordCounts[ex.label]) wordCounts[ex.label] = {};
    const tokens = tokenizeSimple(ex.text);
    for (const tok of tokens) {
      vocab.add(tok);
      wordCounts[ex.label]![tok] = (wordCounts[ex.label]![tok] ?? 0) + 1;
      classTotalWords[ex.label] = (classTotalWords[ex.label] ?? 0) + 1;
    }
  }

  return {
    classes: Object.keys(classDocCounts).sort(),
    classDocCounts,
    wordCounts,
    classTotalWords,
    vocabSize: Math.max(1, vocab.size),
  };
}

export interface TextPrediction {
  predictedLabel: string;
  scorePercent: number;
  matchedWords: string[];
}

export function predictToyText(model: ToyTextModel, text: string): TextPrediction {
  if (model.classes.length === 0) {
    return { predictedLabel: 'Uncertain (no training data)', scorePercent: 0, matchedWords: [] };
  }

  const tokens = tokenizeSimple(text);
  const totalDocs = Object.values(model.classDocCounts).reduce((s, n) => s + n, 0);
  const logScores: { label: string; logP: number }[] = [];

  for (const cls of model.classes) {
    const prior = (model.classDocCounts[cls] ?? 0) / Math.max(1, totalDocs);
    let logP = Math.log(prior || 1e-6);
    const denom = (model.classTotalWords[cls] ?? 0) + model.vocabSize;
    for (const tok of tokens) {
      const c = model.wordCounts[cls]?.[tok] ?? 0;
      logP += Math.log((c + 1) / denom);
    }
    logScores.push({ label: cls, logP });
  }

  logScores.sort((a, b) => b.logP - a.logP || a.label.localeCompare(b.label));
  const maxLog = logScores[0]!.logP;
  const exps = logScores.map((s) => Math.exp(s.logP - maxLog));
  const sumExp = exps.reduce((a, b) => a + b, 0);
  const topProb = Math.round(((exps[0] ?? 0) / Math.max(1e-9, sumExp)) * 100);

  const winner = logScores[0]!.label;
  const matchedWords = tokens.filter((t) => (model.wordCounts[winner]?.[t] ?? 0) > 0);

  return {
    predictedLabel: winner,
    scorePercent: topProb,
    matchedWords: Array.from(new Set(matchedWords)),
  };
}

export interface TextClassifierConfig {
  disclaimer: string;
  starterTrain: TextExample[];
  disjointTest: TextExample[];
  counterexamplePrompt: string;
  questionPrompt: string;
  questionOptions: { id: string; text: string }[];
  expectedOptionId: string;
}

export interface TextClassifierAnswer {
  customTrain: TextExample[];
  customTestText: string;
  hasRunEvaluation: boolean;
  testedCustomPhrase: boolean;
  selectedOptionId: string | null;
}

export function evaluateTextClassifier(
  answer: TextClassifierAnswer,
  config: TextClassifierConfig,
): EngineResult {
  const allTrain = [...config.starterTrain, ...answer.customTrain];
  const model = fitToyTextModel(allTrain);

  if (!answer.hasRunEvaluation) {
    return {
      objectiveChecks: { evaluated: false, conceptCorrect: false },
      feedback: {
        text: 'Click "Train & Test Local Sentiment Model" to evaluate your bag-of-words classifier on the disjoint test sentences and counterexamples!',
        tone: 'warn',
      },
      evidence: { trainCount: allTrain.length },
      passed: false,
    };
  }

  let correct = 0;
  for (const item of config.disjointTest) {
    const pred = predictToyText(model, item.text);
    if (pred.predictedLabel === item.label) correct += 1;
  }

  if (answer.selectedOptionId !== config.expectedOptionId) {
    return {
      objectiveChecks: { evaluated: true, conceptCorrect: false },
      feedback: {
        text: 'Notice how negation phrases like "not helpful" still contain the positive word "helpful"! Re-check the limitation question below.',
        tone: 'warn',
      },
      evidence: { correct, total: config.disjointTest.length },
      passed: false,
    };
  }

  return {
    objectiveChecks: { evaluated: true, conceptCorrect: true },
    feedback: {
      text: `Local text classifier verified (${correct}/${config.disjointTest.length} on disjoint tests)! You spotted why simple word-counting models struggle with negation, context, and sarcasm.`,
      tone: 'ok',
    },
    evidence: { correct, total: config.disjointTest.length, trainCount: allTrain.length },
    passed: true,
  };
}
