import { CheckCircle2, Cpu, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { evaluateIpo, type IpoAnswer } from '@/features/engines/ipo/ipoEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { IpoTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface IpoTaskProps {
  task: IpoTaskConfig;
  mode: WorksheetMode;
  savedValue: IpoAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: IpoAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function IpoTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: IpoTaskProps) {
  const value = savedValue ?? {};
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const updateRow = (rowId: string, field: 'input' | 'process' | 'output', val: string) => {
    const current = value[rowId] ?? { input: '', process: '', output: '' };
    onChange({
      ...value,
      [rowId]: { ...current, [field]: val },
    });
  };

  const handleCheck = () => {
    const res = evaluateIpo(value, task.config);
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
          <Cpu size={14} aria-hidden="true" />
          <span>Input → Process → Output Mapper ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Checked: Passed' : 'Needs Revision'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="stack-md">
        {task.config.rows.map((row) => {
          const sel = value[row.id] ?? { input: '', process: '', output: '' };
          return (
            <div key={row.id} className="flowchart-stage stack-sm">
              <div className="meta-row">
                <strong>{row.deviceName}</strong>
                <span className="pill">
                  {row.deviceCategory === 'manual-tool'
                    ? 'Manual tool'
                    : row.deviceCategory === 'timed-or-switch-machine'
                      ? 'Switch / regular machine'
                      : 'Sensor-driven machine'}
                </span>
              </div>
              <div className="ipo-grid">
                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor={`ipo-in-${task.id}-${row.id}`} className="form-label">
                    Input (Sensor / Trigger)
                  </label>
                  <select
                    id={`ipo-in-${task.id}-${row.id}`}
                    className="select-input"
                    value={sel.input}
                    onChange={(e) => updateRow(row.id, 'input', e.target.value)}
                  >
                    <option value="">Choose input...</option>
                    {task.config.inputOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor={`ipo-proc-${task.id}-${row.id}`} className="form-label">
                    Process (Rule)
                  </label>
                  <select
                    id={`ipo-proc-${task.id}-${row.id}`}
                    className="select-input"
                    value={sel.process}
                    onChange={(e) => updateRow(row.id, 'process', e.target.value)}
                  >
                    <option value="">Choose rule...</option>
                    {task.config.processOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field" style={{ marginBottom: 0 }}>
                  <label htmlFor={`ipo-out-${task.id}-${row.id}`} className="form-label">
                    Output (Action)
                  </label>
                  <select
                    id={`ipo-out-${task.id}-${row.id}`}
                    className="select-input"
                    value={sel.output}
                    onChange={(e) => updateRow(row.id, 'output', e.target.value)}
                  >
                    <option value="">Choose output...</option>
                    {task.config.outputOptions.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check IPO Map</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onChange({})}>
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
