import rawSampleCsv from '@content/sample-data.csv?raw';
import type { EngineResult } from '@/features/engines/types';

export interface AuditCsvRow {
  rowIndex: number; // 1-based data row index (immutable original source)
  day: number;
  area: string;
  fanMinutes: number | null;
  temperatureC: number | null;
  wasteKg: number | null;
}

export type CleanDecision =
  | 'keep-valid'
  | 'keep-explainable-extreme'
  | 'flag-missing'
  | 'flag-impossible'
  | 'remove-duplicate';

export interface DataCleanConfig {
  /** Which rows have expected anomalies (rowIndex -> allowed decisions) */
  expectedDecisions: Record<number, CleanDecision[]>;
  validRangeNote: string;
}

export interface DataCleanAnswer {
  decisions: Record<number, CleanDecision>;
  outlierReason: string;
}

export function parseAuditCsv(csvText: string): AuditCsvRow[] {
  const lines = csvText
    .trim()
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0);
  const rows: AuditCsvRow[] = [];
  for (let i = 1; i < lines.length; i += 1) {
    const parts = lines[i]!.split(',');
    const toNum = (s: string | undefined): number | null => {
      if (!s || s.trim() === '') return null;
      const n = Number(s);
      return Number.isFinite(n) ? n : null;
    };
    rows.push({
      rowIndex: i,
      day: Number(parts[0] ?? i),
      area: (parts[1] ?? '').trim(),
      fanMinutes: toNum(parts[2]),
      temperatureC: toNum(parts[3]),
      wasteKg: toNum(parts[4]),
    });
  }
  return rows;
}

export const SAMPLE_AUDIT_ROWS: AuditCsvRow[] = parseAuditCsv(rawSampleCsv);

export function computeCleanedAuditSummary(
  rows: readonly AuditCsvRow[],
  decisions: Record<number, CleanDecision>,
): {
  keptCount: number;
  removedDuplicates: number;
  flaggedInvalidOrMissing: number;
  avgFanMinutes: number;
  avgTempC: number;
  avgWasteKg: number;
} {
  const keptFan: number[] = [];
  const keptTemp: number[] = [];
  const keptWaste: number[] = [];
  let keptCount = 0;
  let removedDuplicates = 0;
  let flaggedInvalidOrMissing = 0;

  for (const r of rows) {
    const d = decisions[r.rowIndex] ?? 'keep-valid';
    if (d === 'remove-duplicate') {
      removedDuplicates += 1;
      continue;
    }
    if (d === 'flag-missing' || d === 'flag-impossible') {
      flaggedInvalidOrMissing += 1;
      // Preserve valid non-corrupt columns while excluding missing/impossible fields from average
      if (r.fanMinutes !== null && d !== 'flag-missing') keptFan.push(r.fanMinutes);
      if (r.temperatureC !== null && r.temperatureC <= 60) keptTemp.push(r.temperatureC);
      if (r.wasteKg !== null) keptWaste.push(r.wasteKg);
      keptCount += 1;
      continue;
    }
    keptCount += 1;
    if (r.fanMinutes !== null) keptFan.push(r.fanMinutes);
    if (r.temperatureC !== null) keptTemp.push(r.temperatureC);
    if (r.wasteKg !== null) keptWaste.push(r.wasteKg);
  }

  const avg = (arr: number[]) =>
    arr.length > 0 ? Number((arr.reduce((s, v) => s + v, 0) / arr.length).toFixed(1)) : 0;

  return {
    keptCount,
    removedDuplicates,
    flaggedInvalidOrMissing,
    avgFanMinutes: avg(keptFan),
    avgTempC: avg(keptTemp),
    avgWasteKg: avg(keptWaste),
  };
}

export function evaluateDataClean(
  answer: DataCleanAnswer,
  config: DataCleanConfig,
): EngineResult {
  const missingEntries: number[] = [];
  const wrongEntries: number[] = [];

  for (const [rowKey, allowed] of Object.entries(config.expectedDecisions)) {
    const idx = Number(rowKey);
    const chosen = answer.decisions[idx];
    if (!chosen) {
      missingEntries.push(idx);
    } else if (!allowed.includes(chosen)) {
      wrongEntries.push(idx);
    }
  }

  if (missingEntries.length > 0) {
    return {
      objectiveChecks: { allFlagged: false, keptLegitimateExtreme: false },
      feedback: {
        text: `Review and choose a cleaning decision for Row(s) ${missingEntries.join(', ')} before checking.`,
        tone: 'warn',
      },
      evidence: { missingRows: missingEntries.join(',') },
      passed: false,
    };
  }

  if (wrongEntries.length > 0) {
    const first = wrongEntries[0]!;
    let hint = `Check Row ${first} carefully against the valid classroom ranges.`;
    if (first === 3) hint = 'Row 3 (Day 3) has a blank fan_minutes cell—flag it as Missing Value!';
    if (first === 4) hint = 'Row 4 (Day 4) lists 500°C—impossible classroom temperature! Flag as Impossible Value.';
    if (first === 6) hint = 'Row 6 repeats Day 5 identically (180 min, 33°C, 3.0 kg)—remove the exact duplicate!';
    if (first === 7)
      hint =
        'Row 7 (Day 6: 230 min, 35°C, 3.8 kg) is high yet plausible on a hot school day—keep it as an Explainable Extreme instead of blindly deleting!';

    return {
      objectiveChecks: { allFlagged: false, keptLegitimateExtreme: first !== 7 },
      feedback: { text: hint, tone: 'warn' },
      evidence: { firstWrongRow: first },
      passed: false,
    };
  }

  const rawDecisions: Record<number, CleanDecision> = {};
  for (const r of SAMPLE_AUDIT_ROWS) {
    rawDecisions[r.rowIndex] = 'keep-valid';
  }
  const rawSummary = computeCleanedAuditSummary(SAMPLE_AUDIT_ROWS, rawDecisions);
  const summary = computeCleanedAuditSummary(SAMPLE_AUDIT_ROWS, answer.decisions);
  return {
    objectiveChecks: { allFlagged: true, keptLegitimateExtreme: true },
    feedback: {
      text: `Audit data cleaned honestly! Original CSV preserved; Day 3 missing & Day 4 (500°C) flagged, duplicate Day 5 removed, and Day 6 plausible hot-day extreme kept. Mean temperature shifted from ${rawSummary.avgTempC}°C (raw) to ${summary.avgTempC}°C (cleaned)!`,
      tone: 'ok',
    },
    evidence: {
      cleanedAvgTemp: summary.avgTempC,
      cleanedAvgFan: summary.avgFanMinutes,
      removedDuplicates: summary.removedDuplicates,
    },
    passed: true,
  };
}
