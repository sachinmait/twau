import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { ChoiceTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface ChoiceTaskProps {
  task: ChoiceTaskConfig;
  mode: WorksheetMode;
  savedValue: string | null;
  checkRecord?: TaskCheckRecord;
  onChange: (optionId: string | null) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function ChoiceTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: ChoiceTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const handleCheck = () => {
    if (!savedValue) {
      onCheck({
        passed: false,
        assisted,
        feedback: 'Pick one answer card before checking.',
        status: 'needs-revision',
      });
      return;
    }
    const passed = savedValue === task.answerId;
    onCheck({
      passed,
      assisted,
      feedback: passed ? task.feedback.correct : task.feedback.incorrect,
      status: passed ? 'checked' : 'needs-revision',
    });
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">Concept Check ({task.id.toUpperCase()})</span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed
              ? checkRecord.assisted
                ? 'Checked (Assisted)'
                : 'Checked: Passed'
              : 'Needs Revision'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="choice-grid" role="radiogroup" aria-labelledby={`task-title-${task.id}`}>
        {task.options.map((opt) => {
          const selected = savedValue === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`choice-card ${selected ? 'choice-card-selected' : ''}`}
              onClick={() => onChange(opt.id)}
            >
              <span className="choice-dot" aria-hidden="true" />
              <span>{opt.text}</span>
            </button>
          );
        })}
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Answer</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onChange(null)}
          disabled={!savedValue}
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Clear Choice</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${checkRecord.passed ? 'banner-ok' : 'banner-warn'}`}
          role="status"
          aria-live="polite"
        >
          {checkRecord.passed ? (
            <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <XCircle size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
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
