import type { EngineResult } from '@/features/engines/types';

export interface ChartRow {
  id: string;
  label: string;
  value: number;
}

export interface ChartConfig {
  title: string;
  xLabel: string;
  yLabel: string;
  unit: string;
  initialRows: ChartRow[];
  editableValues: boolean;
  /** Optional target updates or trend check question */
  questionPrompt: string;
  questionOptions: { id: string; text: string }[];
  expectedOptionId: string;
  /** Optional minimum total required when learners enter aggregate tallies */
  minTotal?: number;
  feedback?: { correct?: string; incorrect?: string };
}

export interface ChartAnswer {
  rows: ChartRow[];
  selectedOptionId: string | null;
}

export function computeChartStats(rows: readonly ChartRow[]): {
  total: number;
  average: number;
  maxRow: ChartRow | null;
  minRow: ChartRow | null;
} {
  if (rows.length === 0) {
    return { total: 0, average: 0, maxRow: null, minRow: null };
  }
  const total = rows.reduce((s, r) => s + r.value, 0);
  let maxRow = rows[0]!;
  let minRow = rows[0]!;
  for (const r of rows) {
    if (r.value > maxRow.value) maxRow = r;
    if (r.value < minRow.value) minRow = r;
  }
  return {
    total,
    average: Number((total / rows.length).toFixed(2)),
    maxRow,
    minRow,
  };
}

export function evaluateChart(answer: ChartAnswer, config: ChartConfig): EngineResult {
  const rows = answer.rows.length > 0 ? answer.rows : config.initialRows;
  const invalidNum = rows.find((r) => !Number.isFinite(r.value) || r.value < 0 || r.value > 500);
  if (invalidNum) {
    return {
      objectiveChecks: { validData: false, validTrend: false },
      feedback: {
        text: `Check "${invalidNum.label}": counts must be whole numbers between 0 and 500.`,
        tone: 'warn',
      },
      evidence: { invalidRow: invalidNum.id },
      passed: false,
    };
  }

  const stats = computeChartStats(rows);
  if (config.minTotal !== undefined && stats.total < config.minTotal) {
    return {
      objectiveChecks: { validData: false, validTrend: false },
      feedback: {
        text: `Enter aggregate tallies totaling at least ${config.minTotal} ${config.unit} (currently ${stats.total}).`,
        tone: 'warn',
      },
      evidence: { total: stats.total },
      passed: false,
    };
  }

  if (!answer.selectedOptionId) {
    return {
      objectiveChecks: { validData: true, validTrend: false },
      feedback: {
        text: 'Inspect your bar chart and answer the trend question below before checking.',
        tone: 'warn',
      },
      evidence: { total: stats.total, average: stats.average },
      passed: false,
    };
  }

  const ok = answer.selectedOptionId === config.expectedOptionId;
  if (!ok) {
    return {
      objectiveChecks: { validData: true, validTrend: false },
      feedback: {
        text:
          config.feedback?.incorrect ??
          'Compare the tallest and shortest bars and the total count on your chart, then try again.',
        tone: 'warn',
      },
      evidence: { total: stats.total, average: stats.average },
      passed: false,
    };
  }

  return {
    objectiveChecks: { validData: true, validTrend: true },
    feedback: {
      text:
        config.feedback?.correct ??
        `Chart verified! Total = ${stats.total} ${config.unit}, average = ${stats.average}, highest = ${stats.maxRow?.label ?? '-'}.`,
      tone: 'ok',
    },
    evidence: { total: stats.total, average: stats.average },
    passed: true,
  };
}
