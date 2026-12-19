import { CheckCircle2, RotateCcw, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { evaluateEthics, type EthicsAnswer } from '@/features/engines/ethics/ethicsEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { EthicsTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface EthicsTaskProps {
  task: EthicsTaskConfig;
  mode: WorksheetMode;
  savedValue: EthicsAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: EthicsAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function EthicsTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: EthicsTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const value: EthicsAnswer = savedValue ?? {};

  const handleSelect = (scenarioId: string, optionId: string) => {
    onChange({ ...value, [scenarioId]: optionId });
  };

  const handleCheck = () => {
    const res = evaluateEthics(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const handleReset = () => {
    onChange({});
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <ShieldCheck size={14} aria-hidden="true" />
          <span>AI Ethics & Inclusion Safeguard Lab ({task.id.toUpperCase()})</span>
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
        <span>{task.config.disclaimer}</span>
      </div>

      <div className="stack-md">
        {task.config.scenarios.map((sc, idx) => (
          <fieldset
            key={sc.id}
            className="ethics-scenario-card stack-sm"
            style={{ margin: 0 }}
          >
            <legend className="form-label" style={{ padding: '0 6px' }}>
              Case {idx + 1}: {sc.title}
            </legend>
            <p style={{ marginBottom: 4, color: 'var(--ink-secondary)' }}>{sc.description}</p>
            <div className="stack-sm">
              {sc.options.map((opt) => {
                const selected = value[sc.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`choice-option ${selected ? 'choice-option-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`ethics-${task.id}-${sc.id}`}
                      checked={selected}
                      onChange={() => handleSelect(sc.id, opt.id)}
                    />
                    <span>{opt.text}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Verify Safeguard Decisions</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Choices</span>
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
