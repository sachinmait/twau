import { CheckCircle2, RotateCcw, ShieldCheck, XCircle } from 'lucide-react';
import { useState } from 'react';
import {
  evaluatePrivacy,
  type PrivacyAnswer,
} from '@/features/engines/privacy/privacyEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { PrivacyTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface PrivacyTaskProps {
  task: PrivacyTaskConfig;
  mode: WorksheetMode;
  savedValue: PrivacyAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: PrivacyAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function PrivacyTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: PrivacyTaskProps) {
  const value = savedValue ?? {};
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const handleCheck = () => {
    const res = evaluatePrivacy(value, task.config);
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
          <ShieldCheck size={14} aria-hidden="true" />
          <span>Digital Safety &amp; Wellbeing Lab ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Checked: Passed' : 'Needs Review'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      {task.config.mode === 'classify' ? (
        <div className="stack-md">
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            All examples below are fictional—never enter real personal details here.
          </p>
          {task.config.cards.map((card) => {
            const chosen = value.assignments?.[card.id] ?? '';
            return (
              <div key={card.id} className="flowchart-stage stack-sm">
                <strong>{card.text}</strong>
                <div className="meta-row" role="radiogroup" aria-label={card.text}>
                  {task.config.mode === 'classify' &&
                    task.config.categories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        role="radio"
                        aria-checked={chosen === cat.id}
                        className={`btn ${chosen === cat.id ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() =>
                          onChange({
                            ...value,
                            assignments: { ...(value.assignments ?? {}), [card.id]: cat.id },
                          })
                        }
                      >
                        {cat.label}
                      </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="stack-md">
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Design a balanced fictional 24-hour daily routine with plenty of sleep, school, play,
            family time, and offline rest.
          </p>
          <div className="stack-sm">
            {task.config.slots.map((slot) => {
              const current =
                typeof value.hours?.[slot.id] === 'number'
                  ? value.hours[slot.id]!
                  : slot.defaultHours;
              return (
                <div key={slot.id} className="review-row">
                  <label htmlFor={`routine-${task.id}-${slot.id}`} style={{ fontWeight: 700 }}>
                    {slot.label}
                  </label>
                  <div className="meta-row">
                    <input
                      id={`routine-${task.id}-${slot.id}`}
                      type="number"
                      min={0}
                      max={24}
                      className="text-input"
                      style={{ width: 92 }}
                      value={current}
                      onChange={(e) =>
                        onChange({
                          ...value,
                          hours: {
                            ...(value.hours ?? {}),
                            [slot.id]: Math.max(0, Math.min(24, Number(e.target.value) || 0)),
                          },
                        })
                      }
                    />
                    <span>hours</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pill pill-world">
            Total:{' '}
            {task.config.slots.reduce(
              (sum, s) =>
                sum + (typeof value.hours?.[s.id] === 'number' ? value.hours[s.id]! : s.defaultHours),
              0,
            )}{' '}
            / {task.config.totalHours} hours
          </div>
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Decisions</span>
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
