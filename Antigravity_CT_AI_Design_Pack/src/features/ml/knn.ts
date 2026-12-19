/**
 * Real browser-local supervised k-Nearest Neighbors (kNN) classifier.
 * Pure TypeScript, deterministic tie-breaking, zero cloud/API calls, zero preset fake results.
 */

export interface LabeledVector {
  id: string;
  label: string;
  x: number[];
  condition?: string;
  subgroup?: string;
}

export interface KnnModel {
  k: number;
  train: LabeledVector[];
  classes: string[];
  classCounts: Record<string, number>;
}

export interface KnnPrediction {
  id: string;
  predictedLabel: string;
  voteCount: number;
  totalVotes: number;
  /** Simple vote fraction (0..100), explicitly NOT a calibrated probability */
  voteScorePercent: number;
  nearestIds: string[];
}

export interface ClassMetric {
  label: string;
  total: number;
  correct: number;
  accuracyPercent: number;
}

export interface GroupMetric {
  group: string;
  total: number;
  correct: number;
  accuracyPercent: number;
  errorRatePercent: number;
}

export interface KnnEvaluationReport {
  total: number;
  correct: number;
  accuracyPercent: number;
  disjointValid: boolean;
  overlappingIds: string[];
  classes: string[];
  perClass: ClassMetric[];
  perGroup: GroupMetric[];
  /** confusionMatrix[actualLabel][predictedLabel] = count */
  confusionMatrix: Record<string, Record<string, number>>;
  predictions: (KnnPrediction & {
    actualLabel: string;
    correct: boolean;
    condition?: string;
    subgroup?: string;
  })[];
}

export function euclideanDistance(a: readonly number[], b: readonly number[]): number {
  let sumSq = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i += 1) {
    const diff = (a[i] ?? 0) - (b[i] ?? 0);
    sumSq += diff * diff;
  }
  return Math.sqrt(sumSq);
}

export function checkDisjointSplits(
  train: readonly LabeledVector[],
  test: readonly LabeledVector[],
): { disjointValid: boolean; overlappingIds: string[] } {
  const trainIds = new Set(train.map((r) => r.id));
  const overlappingIds = test.filter((r) => trainIds.has(r.id)).map((r) => r.id);
  return {
    disjointValid: overlappingIds.length === 0,
    overlappingIds,
  };
}

export function fitKnn(trainRecords: readonly LabeledVector[], requestedK = 3): KnnModel {
  const cleanTrain = trainRecords.map((r) => ({
    ...r,
    x: [...r.x],
  }));
  const classCounts: Record<string, number> = {};
  for (const rec of cleanTrain) {
    classCounts[rec.label] = (classCounts[rec.label] ?? 0) + 1;
  }
  const classes = Object.keys(classCounts).sort();

  // Clamp k safely to [1, train.length] and prefer odd k when available
  let k = Math.max(1, Math.min(Math.floor(requestedK), Math.max(1, cleanTrain.length)));
  if (k % 2 === 0 && k > 1) {
    k -= 1;
  }

  return {
    k,
    train: cleanTrain,
    classes,
    classCounts,
  };
}

/**
 * Predicts strictly from feature vector `x` — never receives ground-truth test labels!
 */
export function predictKnn(model: KnnModel, id: string, features: readonly number[]): KnnPrediction {
  if (model.train.length === 0) {
    return {
      id,
      predictedLabel: 'Uncertain (no training data)',
      voteCount: 0,
      totalVotes: 0,
      voteScorePercent: 0,
      nearestIds: [],
    };
  }

  const ranked = model.train
    .map((tr) => ({
      rec: tr,
      d: euclideanDistance(features, tr.x),
    }))
    .sort((a, b) => a.d - b.d || a.rec.id.localeCompare(b.rec.id));

  const neighbors = ranked.slice(0, Math.min(model.k, ranked.length));
  const counts = new Map<string, number>();
  for (const n of neighbors) {
    counts.set(n.rec.label, (counts.get(n.rec.label) ?? 0) + 1);
  }

  // Deterministic tie-break: highest votes, then alphabetical label
  const sortedVotes = Array.from(counts.entries()).sort(
    (a, b) => b[1] - a[1] || a[0].localeCompare(b[0]),
  );
  const [winnerLabel, winnerVotes] = sortedVotes[0]!;
  const totalVotes = neighbors.length;

  return {
    id,
    predictedLabel: winnerLabel,
    voteCount: winnerVotes,
    totalVotes,
    voteScorePercent: totalVotes > 0 ? Math.round((winnerVotes / totalVotes) * 100) : 0,
    nearestIds: neighbors.map((n) => n.rec.id),
  };
}

/**
 * Evaluates a fitted kNN model on an independent test set.
 * Labels are compared strictly AFTER predictKnn returns.
 */
export function evaluateKnn(
  model: KnnModel,
  testRecords: readonly LabeledVector[],
): KnnEvaluationReport {
  const { disjointValid, overlappingIds } = checkDisjointSplits(model.train, testRecords);

  const allClassesSet = new Set<string>([
    ...model.classes,
    ...testRecords.map((t) => t.label),
  ]);
  const classes = Array.from(allClassesSet).sort();

  const confusionMatrix: Record<string, Record<string, number>> = {};
  for (const actual of classes) {
    confusionMatrix[actual] = {};
    for (const pred of classes) {
      confusionMatrix[actual]![pred] = 0;
    }
  }

  const predictions = testRecords.map((item) => {
    // Strictly pass ONLY id and x (never item.label) to predictKnn
    const pred = predictKnn(model, item.id, item.x);
    const correct = pred.predictedLabel === item.label;
    if (confusionMatrix[item.label] && confusionMatrix[item.label]![pred.predictedLabel] !== undefined) {
      confusionMatrix[item.label]![pred.predictedLabel]! += 1;
    }
    return {
      ...pred,
      actualLabel: item.label,
      correct,
      condition: item.condition,
      subgroup: item.subgroup,
    };
  });

  const total = predictions.length;
  const correct = predictions.filter((p) => p.correct).length;
  const accuracyPercent = total > 0 ? Math.round((correct / total) * 100) : 0;

  const perClass: ClassMetric[] = classes.map((label) => {
    const subset = predictions.filter((p) => p.actualLabel === label);
    const c = subset.filter((p) => p.correct).length;
    return {
      label,
      total: subset.length,
      correct: c,
      accuracyPercent: subset.length > 0 ? Math.round((c / subset.length) * 100) : 0,
    };
  });

  const groupKeys = Array.from(
    new Set(predictions.map((p) => p.subgroup ?? p.condition ?? 'all')),
  ).sort();

  const perGroup: GroupMetric[] = groupKeys.map((group) => {
    const subset = predictions.filter((p) => (p.subgroup ?? p.condition ?? 'all') === group);
    const c = subset.filter((p) => p.correct).length;
    const acc = subset.length > 0 ? Math.round((c / subset.length) * 100) : 0;
    return {
      group,
      total: subset.length,
      correct: c,
      accuracyPercent: acc,
      errorRatePercent: subset.length > 0 ? 100 - acc : 0,
    };
  });

  return {
    total,
    correct,
    accuracyPercent,
    disjointValid,
    overlappingIds,
    classes,
    perClass,
    perGroup,
    confusionMatrix,
    predictions,
  };
}
