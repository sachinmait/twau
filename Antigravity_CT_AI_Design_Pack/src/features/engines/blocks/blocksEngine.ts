import type { EngineResult } from '@/features/engines/types';

export type BlockNode =
  | { kind: 'action'; actionId: string; label: string }
  | { kind: 'repeat'; count: number; body: BlockNode[] }
  | { kind: 'ifElse'; conditionKey: string; thenBody: BlockNode[]; elseBody: BlockNode[] }
  | { kind: 'onEvent'; eventKey: string; body: BlockNode[] };

export interface BlockTestScenario {
  id: string;
  label: string;
  event?: string;
  conditions: Record<string, boolean>;
  expectedTrace: string[];
}

export interface BlocksConfig {
  mode: 'event' | 'loop' | 'conditional';
  availableActions: { id: string; label: string }[];
  availableEvents?: { id: string; label: string }[];
  availableConditions?: { id: string; label: string }[];
  maxRepeatCount?: number;
  maxStepsBudget?: number;
  requireLoop?: boolean;
  maxBlocksAllowed?: number;
  scenarios: BlockTestScenario[];
  feedback?: { correct?: string; incorrect?: string };
}

export interface BlocksProgramAnswer {
  eventKey: string;
  useRepeat: boolean;
  repeatCount: number;
  useIfElse: boolean;
  conditionKey: string;
  mainActions: string[];
  elseActions: string[];
}

export const MAX_SAFE_REPEAT = 100;
export const MAX_SAFE_STEPS = 200;

/**
 * Pure bounded mini-AST block interpreter. Zero eval() or arbitrary JS execution.
 */
export function buildAstFromProgram(
  program: BlocksProgramAnswer,
  actionLabels: Record<string, string>,
): BlockNode[] {
  const toActionNodes = (ids: string[]): BlockNode[] =>
    ids.map((id) => ({ kind: 'action', actionId: id, label: actionLabels[id] ?? id }));

  let inner: BlockNode[];
  if (program.useIfElse) {
    inner = [
      {
        kind: 'ifElse',
        conditionKey: program.conditionKey,
        thenBody: toActionNodes(program.mainActions),
        elseBody: toActionNodes(program.elseActions),
      },
    ];
  } else {
    inner = toActionNodes(program.mainActions);
  }

  if (program.useRepeat) {
    const safeCount = Math.max(0, Math.min(MAX_SAFE_REPEAT, Math.floor(program.repeatCount)));
    inner = [{ kind: 'repeat', count: safeCount, body: inner }];
  }

  if (program.eventKey) {
    return [{ kind: 'onEvent', eventKey: program.eventKey, body: inner }];
  }
  return inner;
}

export function executeBlockAst(
  nodes: BlockNode[],
  scenario: BlockTestScenario,
  stepBudget = MAX_SAFE_STEPS,
): { trace: string[]; hitBudget: boolean } {
  const trace: string[] = [];
  let hitBudget = false;

  const runList = (list: BlockNode[]) => {
    for (const node of list) {
      if (trace.length >= stepBudget) {
        hitBudget = true;
        return;
      }
      if (node.kind === 'action') {
        trace.push(node.actionId);
      } else if (node.kind === 'onEvent') {
        if (!scenario.event || scenario.event === node.eventKey) {
          runList(node.body);
        }
      } else if (node.kind === 'repeat') {
        const clamped = Math.max(0, Math.min(MAX_SAFE_REPEAT, node.count));
        for (let i = 0; i < clamped; i += 1) {
          if (trace.length >= stepBudget) {
            hitBudget = true;
            return;
          }
          runList(node.body);
        }
      } else if (node.kind === 'ifElse') {
        const branch = scenario.conditions[node.conditionKey] ? node.thenBody : node.elseBody;
        runList(branch);
      }
    }
  };

  runList(nodes);
  return { trace, hitBudget };
}

export function evaluateBlocksProgram(
  program: BlocksProgramAnswer,
  config: BlocksConfig,
): EngineResult {
  const actionLabels = Object.fromEntries(config.availableActions.map((a) => [a.id, a.label]));
  const ast = buildAstFromProgram(program, actionLabels);
  const budget = Math.min(config.maxStepsBudget ?? MAX_SAFE_STEPS, MAX_SAFE_STEPS);

  if (config.requireLoop && !program.useRepeat) {
    return {
      objectiveChecks: { usesLoop: false, scenariosPassed: false },
      feedback: {
        text: 'Turn on the Repeat block so you shorten the repeated steps into one loop!',
        tone: 'warn',
      },
      evidence: { usesLoop: false },
      passed: false,
    };
  }

  if (
    config.maxBlocksAllowed !== undefined &&
    program.mainActions.length > config.maxBlocksAllowed
  ) {
    return {
      objectiveChecks: { compactProgram: false, scenariosPassed: false },
      feedback: {
        text: `Use at most ${config.maxBlocksAllowed} action block(s) inside your loop instead of writing every step out longhand.`,
        tone: 'warn',
      },
      evidence: { blockCount: program.mainActions.length },
      passed: false,
    };
  }

  const scenarioResults = config.scenarios.map((sc) => {
    const { trace, hitBudget } = executeBlockAst(ast, sc, budget);
    const matched =
      !hitBudget &&
      trace.length === sc.expectedTrace.length &&
      trace.every((act, i) => act === sc.expectedTrace[i]);
    return { sc, trace, hitBudget, matched };
  });

  const failed = scenarioResults.find((r) => !r.matched);
  if (failed) {
    return {
      objectiveChecks: { scenariosPassed: false, bounded: !failed.hitBudget },
      feedback: {
        text: failed.hitBudget
          ? 'Your loop exceeded the safe step limit! Reduce the repeat count.'
          : `Test "${failed.sc.label}" produced [${failed.trace.map((id) => actionLabels[id] ?? id).join(' → ') || 'nothing'}] instead of [${failed.sc.expectedTrace.map((id) => actionLabels[id] ?? id).join(' → ')}]. Check your blocks and condition branches.`,
        tone: 'warn',
      },
      evidence: {
        passedScenarios: scenarioResults.filter((r) => r.matched).length,
        totalScenarios: scenarioResults.length,
      },
      passed: false,
    };
  }

  return {
    objectiveChecks: { scenariosPassed: true, bounded: true },
    feedback: {
      text:
        config.feedback?.correct ??
        `All ${scenarioResults.length}/${scenarioResults.length} test cases produced the exact expected trace!`,
      tone: 'ok',
    },
    evidence: {
      passedScenarios: scenarioResults.length,
      totalScenarios: scenarioResults.length,
      usedRepeat: program.useRepeat,
    },
    passed: true,
  };
}
