import type { EngineResult } from '@/features/engines/types';

export interface TreeQuestionOption {
  id: string;
  label: string;
  /** Attribute key tested as boolean */
  attribute: string;
}

export interface TreeTestItem {
  id: string;
  name: string;
  attributes: Record<string, boolean>;
  expectedLeaf: string;
}

export interface TreeConfig {
  questions: TreeQuestionOption[];
  leaves: { id: string; label: string }[];
  testItems: TreeTestItem[];
  /** Depth-2 decision tree: root question -> yesBranch (leaf or sub-question) & noBranch (leaf or sub-question) */
  allowSubQuestions?: boolean;
  feedback?: { correct?: string; incorrect?: string };
}

export interface TreeBuilderAnswer {
  rootQuestionId: string | null;
  yesLeafId: string | null;
  noQuestionId: string | null;
  noYesLeafId: string | null;
  noNoLeafId: string | null;
}

export interface TreeTraceItem {
  itemId: string;
  name: string;
  path: string[];
  predictedLeaf: string;
  expectedLeaf: string;
  correct: boolean;
}

export function runDecisionTree(
  answer: TreeBuilderAnswer,
  config: TreeConfig,
): { complete: boolean; acyclic: boolean; traces: TreeTraceItem[]; error?: string } {
  const qById = new Map(config.questions.map((q) => [q.id, q]));
  const leafById = new Map(config.leaves.map((l) => [l.id, l]));

  if (!answer.rootQuestionId || !answer.yesLeafId) {
    return {
      complete: false,
      acyclic: true,
      traces: [],
      error: 'Choose a starting Yes/No question and a Yes-branch outcome first.',
    };
  }

  const useSub = Boolean(config.allowSubQuestions);
  if (useSub) {
    if (!answer.noQuestionId || !answer.noYesLeafId || !answer.noNoLeafId) {
      return {
        complete: false,
        acyclic: true,
        traces: [],
        error: 'Complete the second Yes/No question and both of its outcomes on the No branch.',
      };
    }
    if (answer.noQuestionId === answer.rootQuestionId) {
      return {
        complete: false,
        acyclic: false,
        traces: [],
        error: 'Each branch must ask a different question so the tree does not repeat itself.',
      };
    }
  } else if (!answer.noNoLeafId) {
    return {
      complete: false,
      acyclic: true,
      traces: [],
      error: 'Choose an outcome for the No branch.',
    };
  }

  const rootQ = qById.get(answer.rootQuestionId);
  if (!rootQ) {
    return { complete: false, acyclic: true, traces: [], error: 'Unknown root question.' };
  }

  const traces: TreeTraceItem[] = config.testItems.map((item) => {
    const path: string[] = [];
    const rootAns = Boolean(item.attributes[rootQ.attribute]);
    path.push(`${rootQ.label} → ${rootAns ? 'Yes' : 'No'}`);

    let predictedLeafId: string;
    if (rootAns) {
      predictedLeafId = answer.yesLeafId!;
    } else if (useSub && answer.noQuestionId) {
      const subQ = qById.get(answer.noQuestionId)!;
      const subAns = Boolean(item.attributes[subQ.attribute]);
      path.push(`${subQ.label} → ${subAns ? 'Yes' : 'No'}`);
      predictedLeafId = subAns ? answer.noYesLeafId! : answer.noNoLeafId!;
    } else {
      predictedLeafId = answer.noNoLeafId!;
    }

    const predictedLabel = leafById.get(predictedLeafId)?.label ?? predictedLeafId;
    return {
      itemId: item.id,
      name: item.name,
      path,
      predictedLeaf: predictedLabel,
      expectedLeaf: leafById.get(item.expectedLeaf)?.label ?? item.expectedLeaf,
      correct: predictedLeafId === item.expectedLeaf,
    };
  });

  return { complete: true, acyclic: true, traces };
}

export function evaluateDecisionTree(
  answer: TreeBuilderAnswer,
  config: TreeConfig,
): EngineResult {
  const run = runDecisionTree(answer, config);
  if (!run.complete || !run.acyclic) {
    return {
      objectiveChecks: { completeTree: run.complete, acyclic: run.acyclic, allTestPass: false },
      feedback: { text: run.error ?? 'Finish building every branch before testing.', tone: 'warn' },
      evidence: { complete: run.complete },
      passed: false,
    };
  }

  const passedCount = run.traces.filter((t) => t.correct).length;
  const total = run.traces.length;
  const allPass = passedCount === total && total > 0;

  if (!allPass) {
    const firstBad = run.traces.find((t) => !t.correct);
    return {
      objectiveChecks: { completeTree: true, acyclic: true, allTestPass: false },
      feedback: {
        text:
          config.feedback?.incorrect ??
          `${passedCount}/${total} test cards matched. For example, "${firstBad?.name}" went to "${firstBad?.predictedLeaf}" instead of "${firstBad?.expectedLeaf}". Adjust your Yes/No questions or leaves.`,
        tone: 'warn',
      },
      evidence: { passedCount, total },
      passed: false,
    };
  }

  return {
    objectiveChecks: { completeTree: true, acyclic: true, allTestPass: true },
    feedback: {
      text:
        config.feedback?.correct ??
        `All ${total}/${total} unseen test cards classified accurately through your Yes/No decision tree!`,
      tone: 'ok',
    },
    evidence: { passedCount, total },
    passed: true,
  };
}
