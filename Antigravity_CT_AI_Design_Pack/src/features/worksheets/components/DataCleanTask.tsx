import { CheckCircle2, FileSpreadsheet, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  computeCleanedAuditSummary,
  evaluateDataClean,
  SAMPLE_AUDIT_ROWS,
  type CleanDecision,
  type DataCleanAnswer,
} from '@/features/engines/dataClean/dataCleanEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { DataCleanTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface DataCleanTaskProps {
  task: DataCleanTaskConfig;
  mode: WorksheetMode;
  savedValue: DataCleanAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: DataCleanAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

const DECISION_OPTIONS: { value: CleanDecision; label: string }[] = [
  { value: 'keep-valid', label: 'Keep as Valid' },
  { value: 'keep-explainable-extreme', label: 'Keep — Explainable Extreme' },
  { value: 'flag-missing', label: 'Flag Missing Value' },
  { value: 'flag-impossible', label: 'Flag Impossible Value' },
  { value: 'remove-duplicate', label: 'Remove Exact Duplicate' },
];

export function DataCleanTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: DataCleanTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const defaultDecisions = useMemo(() => {
    const out: Record<number, CleanDecision> = {};
    for (const r of SAMPLE_AUDIT_ROWS) {
      out[r.rowIndex] = 'keep-valid';
    }
    return out;
  }, []);

  const value: DataCleanAnswer = savedValue ?? {
    decisions: defaultDecisions,
    outlierReason: '',
  };

  const rawSummary = useMemo(
    () => computeCleanedAuditSummary(SAMPLE_AUDIT_ROWS, defaultDecisions),
    [defaultDecisions],
  );
  const cleanedSummary = useMemo(
    () => computeCleanedAuditSummary(SAMPLE_AUDIT_ROWS, value.decisions),
    [value.decisions],
  );

  const setRowDecision = (rowIndex: number, decision: CleanDecision) => {
    onChange({
      ...value,
      decisions: { ...value.decisions, [rowIndex]: decision },
    });
  };

  const handleReset = () => {
    onChange({ decisions: defaultDecisions, outlierReason: '' });
  };

  const handleCheck = () => {
    const res = evaluateDataClean(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <FileSpreadsheet size={14} aria-hidden="true" />
          <span>Data Cleaning & Audit Lab ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed
              ? checkRecord.assisted
                ? 'Verified (Assisted)'
                : 'Verified Independently'
              : 'Needs Revision'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="banner banner-info" role="note">
        <span>
          <strong>Original CSV preserved:</strong> {task.config.validRangeNote} Inspect every row of{' '}
          <code>sample-data.csv</code> below—do NOT delete legitimate hot-day extremes!
        </span>
      </div>

      {/* Before vs After Summary Comparison */}
      <div className="metric-strip">
        <div className="metric-tile">
          <span className="metric-label">Raw Mean Temp (Uncleaned)</span>
          <strong className="metric-value">{rawSummary.avgTempC}°C</strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Cleaned Mean Temp</span>
          <strong className="metric-value">{cleanedSummary.avgTempC}°C</strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Cleaned Mean Fan Use</span>
          <strong className="metric-value">{cleanedSummary.avgFanMinutes} min</strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Flagged / Duplicates Removed</span>
          <strong className="metric-value">
            {cleanedSummary.flaggedInvalidOrMissing} flagged · {cleanedSummary.removedDuplicates}{' '}
            dup
          </strong>
        </div>
      </div>

      {/* Immutable CSV Audit Table + Per-Row Cleaning Decision */}
      <div
        className="table-scroll"
        role="region"
        aria-label="School resource audit CSV table"
        tabIndex={0}
      >
        <table className="data-table">
          <caption>School Resource Audit (content/sample-data.csv — Original Values Preserved)</caption>
          <thead>
            <tr>
              <th>Row</th>
              <th>Day</th>
              <th>Area</th>
              <th>Fan Minutes</th>
              <th>Temp (°C)</th>
              <th>Waste (kg)</th>
              <th>Cleaning Decision</th>
            </tr>
          </thead>
          <tbody>
            {SAMPLE_AUDIT_ROWS.map((row) => {
              const decision = value.decisions[row.rowIndex] ?? 'keep-valid';
              const isAlertRow =
                row.fanMinutes === null ||
                (row.temperatureC !== null && row.temperatureC > 60) ||
                decision !== 'keep-valid';
              return (
                <tr key={row.rowIndex} className={isAlertRow ? 'audit-row-highlight' : ''}>
                  <td>#{row.rowIndex}</td>
                  <td>Day {row.day}</td>
                  <td>{row.area}</td>
                  <td>
                    {row.fanMinutes === null ? (
                      <span className="pill pill-warn">MISSING</span>
                    ) : (
                      row.fanMinutes
                    )}
                  </td>
                  <td>
                    {row.temperatureC !== null && row.temperatureC > 60 ? (
                      <span className="pill pill-warn">{row.temperatureC}°C (!)</span>
                    ) : (
                      `${row.temperatureC}°C`
                    )}
                  </td>
                  <td>{row.wasteKg} kg</td>
                  <td>
                    <label htmlFor={`clean-row-${task.id}-${row.rowIndex}`} className="sr-only">
                      Cleaning decision for Row {row.rowIndex} (Day {row.day})
                    </label>
                    <select
                      id={`clean-row-${task.id}-${row.rowIndex}`}
                      className="select-input"
                      value={decision}
                      onChange={(e) =>
                        setRowDecision(row.rowIndex, e.target.value as CleanDecision)
                      }
                    >
                      {DECISION_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Document Decision Log */}
      <div className="form-field" style={{ marginBottom: 0 }}>
        <label htmlFor={`clean-log-${task.id}`} className="form-label">
          Decision Log Note (Optional for automated check; reviewed by teacher): Why did you keep
          Day 6 (230 min, 35°C, 3.8 kg) while flagging Day 4 (500°C)?
        </label>
        <textarea
          id={`clean-log-${task.id}`}
          className="text-area"
          rows={2}
          maxLength={280}
          placeholder="Example: 35°C is realistic on a very hot afternoon, whereas 500°C is impossible in a classroom..."
          value={value.outlierReason}
          onChange={(e) => onChange({ ...value, outlierReason: e.target.value })}
        />
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Verify Data Cleaning Decisions</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Decisions</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${checkRecord.passed ? 'banner-ok' : 'banner-warn'}`}
          role="status"
          aria-live="polite"
        >
          <span>{checkRecord.feedback}</span>
        </div>
      )}

      <HintLadderBox
        hint={task.hint}
        hintLadder={task.hintLadder}
        mode={mode}
        onRevealWorkedExample={() => setAssisted(true)}
      />
    </div>
  );
}
