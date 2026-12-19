import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { deterministicShuffle } from '@/features/engines/prng';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { MatchTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface MatchTaskProps {
  task: MatchTaskConfig;
  mode: WorksheetMode;
  savedPairs: Record<string, string>;
  checkRecord?: TaskCheckRecord;
  onChange: (pairs: Record<string, string>) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function MatchTask({
  task,
  mode,
  savedPairs,
  checkRecord,
  onChange,
  onCheck,
}: MatchTaskProps) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const rightOptions = useMemo(
    () => deterministicShuffle(task.pairs, 77),
    [task.pairs],
  );

  const handleRightPick = (rightId: string) => {
    if (!selectedLeft) return;
    const next = { ...savedPairs };
    // Ensure one-to-one mapping cleanly
    for (const [k, v] of Object.entries(next)) {
      if (v === rightId) delete next[k];
    }
    next[selectedLeft] = rightId;
    onChange(next);
    setSelectedLeft(null);
  };

  const handleCheck = () => {
    if (Object.keys(savedPairs).length < task.pairs.length) {
      onCheck({
        passed: false,
        assisted,
        feedback: `Match all ${task.pairs.length} pairs before checking.`,
        status: 'needs-revision',
      });
      return;
    }
    const allCorrect = task.pairs.every((p) => savedPairs[p.id] === p.id);
    onCheck({
      passed: allCorrect,
      assisted,
      feedback: allCorrect ? task.feedback.correct : task.feedback.incorrect,
      status: allCorrect ? 'checked' : 'needs-revision',
    });
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">Match Pairs ({task.id.toUpperCase()})</span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Checked: Passed' : 'Needs Revision'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>
      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
        Step 1: select an item on the left. Step 2: select its matching description on the right.
      </p>

      <div className="match-columns">
        <div className="stack-sm">
          <span className="form-label">Stages / Items</span>
          {task.pairs.map((pair, idx) => {
            const pairedRightId = savedPairs[pair.id];
            const isSelected = selectedLeft === pair.id;
            return (
              <button
                key={pair.id}
                type="button"
                className={`choice-card ${isSelected ? 'choice-card-selected' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setSelectedLeft(isSelected ? null : pair.id)}
              >
                <span className="step-badge" aria-hidden="true">
                  {idx + 1}
                </span>
                <span>
                  {pair.left}
                  {pairedRightId && (
                    <span className="pill pill-world" style={{ marginLeft: 8 }}>
                      Paired
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        <div className="stack-sm">
          <span className="form-label">Matching Descriptions</span>
          {rightOptions.map((opt) => {
            const pairedLeftEntry = Object.entries(savedPairs).find(([, v]) => v === opt.id);
            const pairedIndex = pairedLeftEntry
              ? task.pairs.findIndex((p) => p.id === pairedLeftEntry[0])
              : -1;
            return (
              <button
                key={opt.id}
                type="button"
                className={`choice-card ${pairedIndex >= 0 ? 'choice-card-selected' : ''}`}
                disabled={!selectedLeft}
                onClick={() => handleRightPick(opt.id)}
              >
                {pairedIndex >= 0 && (
                  <span className="step-badge" aria-hidden="true">
                    {pairedIndex + 1}
                  </span>
                )}
                <span>{opt.right}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Matches</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={Object.keys(savedPairs).length === 0}
          onClick={() => {
            setSelectedLeft(null);
            onChange({});
          }}
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Matches</span>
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
