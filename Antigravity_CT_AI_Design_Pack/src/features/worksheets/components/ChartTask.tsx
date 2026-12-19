import { BarChart3, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  computeChartStats,
  evaluateChart,
  type ChartAnswer,
} from '@/features/engines/chart/chartEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { ChartTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface ChartTaskProps {
  task: ChartTaskConfig;
  mode: WorksheetMode;
  savedValue: ChartAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: ChartAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function ChartTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: ChartTaskProps) {
  const rows =
    savedValue && savedValue.rows.length > 0 ? savedValue.rows : task.config.initialRows;
  const selectedOptionId = savedValue?.selectedOptionId ?? null;
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const stats = useMemo(() => computeChartStats(rows), [rows]);
  const maxVal = Math.max(1, ...rows.map((r) => r.value));

  const updateRowVal = (id: string, val: number) => {
    const nextRows = rows.map((r) => (r.id === id ? { ...r, value: val } : r));
    onChange({ rows: nextRows, selectedOptionId });
  };

  const handleCheck = () => {
    const res = evaluateChart({ rows, selectedOptionId }, task.config);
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
          <BarChart3 size={14} aria-hidden="true" />
          <span>Data Table &amp; Chart Workbench ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Chart Verified' : 'Needs Review'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="grid-workbench">
        {/* Editable Aggregate Tally Table */}
        <div className="trace-table-wrap">
          <table className="data-table">
            <caption>
              {task.config.title} (Aggregate counts only — no personal names)
            </caption>
            <thead>
              <tr>
                <th scope="col">{task.config.xLabel}</th>
                <th scope="col">
                  {task.config.yLabel} ({task.config.unit})
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>
                    <label htmlFor={`chart-row-${task.id}-${row.id}`}>{row.label}</label>
                  </td>
                  <td>
                    {task.config.editableValues ? (
                      <input
                        id={`chart-row-${task.id}-${row.id}`}
                        type="number"
                        min={0}
                        max={500}
                        className="text-input"
                        style={{ width: 96, minHeight: 44 }}
                        value={row.value}
                        onChange={(e) => updateRowVal(row.id, Math.max(0, Number(e.target.value) || 0))}
                      />
                    ) : (
                      <strong>{row.value}</strong>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="meta-row" style={{ marginTop: 10 }}>
            <span className="pill">
              Total: <strong>{stats.total}</strong> {task.config.unit}
            </span>
            <span className="pill">
              Average: <strong>{stats.average}</strong>
            </span>
            <span className="pill pill-world">
              Highest: <strong>{stats.maxRow?.label ?? '-'}</strong>
            </span>
          </div>
        </div>

        {/* Live Accessible SVG Bar Chart */}
        <div className="flowchart-stage stack-sm">
          <strong>{task.config.title}</strong>
          <svg
            viewBox={`0 0 360 210`}
            role="img"
            aria-label={`Bar chart of ${task.config.title}. ${rows.map((r) => `${r.label}: ${r.value} ${task.config.unit}`).join(', ')}.`}
            style={{ width: '100%', maxWidth: 420, background: '#FFFFFF', borderRadius: 10 }}
          >
            <line x1="40" y1="20" x2="40" y2="165" stroke="#17253A" strokeWidth="2" />
            <line x1="40" y1="165" x2="345" y2="165" stroke="#17253A" strokeWidth="2" />
            {rows.map((r, i) => {
              const slotW = 290 / Math.max(1, rows.length);
              const barW = Math.min(44, slotW * 0.6);
              const x = 50 + i * slotW + (slotW - barW) / 2;
              const h = Math.round((r.value / maxVal) * 125);
              const y = 165 - h;
              return (
                <g key={r.id}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx="4"
                    fill="#174EA6"
                  />
                  <text
                    x={x + barW / 2}
                    y={Math.max(14, y - 6)}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="700"
                    fill="#17253A"
                  >
                    {r.value}
                  </text>
                  <text
                    x={x + barW / 2}
                    y="184"
                    textAnchor="middle"
                    fontSize="11"
                    fill="#394B63"
                  >
                    {r.label.slice(0, 10)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Trend Reasoning Question */}
      <div className="stack-sm">
        <strong>{task.config.questionPrompt}</strong>
        <div className="choice-grid" role="radiogroup" aria-label={task.config.questionPrompt}>
          {task.config.questionOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selectedOptionId === opt.id}
              className={`choice-card ${selectedOptionId === opt.id ? 'choice-card-selected' : ''}`}
              onClick={() => onChange({ rows, selectedOptionId: opt.id })}
            >
              <span className="choice-dot" aria-hidden="true" />
              <span>{opt.text}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Chart &amp; Finding</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onChange({ rows: task.config.initialRows, selectedOptionId: null })}
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${checkRecord.passed ? 'banner-ok' : 'banner-warn'}`}
          role="status"
          aria-live="polite"
        >
          {checkRecord.passed ? (
            <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          ) : (
            <XCircle size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
          )}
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
