import type { EngineResult } from '@/features/engines/types';

export interface IpoRowConfig {
  id: string;
  deviceName: string;
  deviceCategory: 'manual-tool' | 'timed-or-switch-machine' | 'sensor-smart-machine';
  expectedInput: string;
  expectedProcess: string;
  expectedOutput: string;
}

export interface IpoConfig {
  rows: IpoRowConfig[];
  inputOptions: string[];
  processOptions: string[];
  outputOptions: string[];
  feedback?: { correct?: string; incorrect?: string };
}

export interface IpoRowSelection {
  input: string;
  process: string;
  output: string;
}

export type IpoAnswer = Record<string, IpoRowSelection>;

export function evaluateIpo(answer: IpoAnswer, config: IpoConfig): EngineResult {
  let complete = 0;
  let correctRows = 0;
  let firstError = '';

  for (const row of config.rows) {
    const sel = answer[row.id];
    if (sel && sel.input && sel.process && sel.output) {
      complete += 1;
      const ok =
        sel.input === row.expectedInput &&
        sel.process === row.expectedProcess &&
        sel.output === row.expectedOutput;
      if (ok) {
        correctRows += 1;
      } else if (!firstError) {
        firstError = `Check "${row.deviceName}" — trace what it senses or receives (Input), the rule it follows (Process), and what happens (Output).`;
      }
    }
  }

  if (complete < config.rows.length) {
    return {
      objectiveChecks: { allCompleted: false, allAccurate: false },
      feedback: {
        text: `Complete Input, Process, and Output for all ${config.rows.length} devices (${complete}/${config.rows.length} completed).`,
        tone: 'warn',
      },
      evidence: { complete, total: config.rows.length },
      passed: false,
    };
  }

  if (correctRows < config.rows.length) {
    return {
      objectiveChecks: { allCompleted: true, allAccurate: false },
      feedback: {
        text: firstError || config.feedback?.incorrect || 'Review one of your Input → Process → Output rows.',
        tone: 'warn',
      },
      evidence: { correctRows, total: config.rows.length },
      passed: false,
    };
  }

  return {
    objectiveChecks: { allCompleted: true, allAccurate: true },
    feedback: {
      text:
        config.feedback?.correct ??
        'All devices mapped accurately! Remember: sensor-driven machines follow programmed rules—they do not think or feel like humans.',
      tone: 'ok',
    },
    evidence: { correctRows, total: config.rows.length },
    passed: true,
  };
}
