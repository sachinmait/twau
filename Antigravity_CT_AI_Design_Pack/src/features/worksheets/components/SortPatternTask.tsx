import { CheckCircle2, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import {
  evaluateSortPattern,
  type SortPatternAnswer,
} from '@/features/engines/sortPattern/sortPatternEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { SortPatternTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface SortPatternTaskProps {
  task: SortPatternTaskConfig;
  mode: WorksheetMode;
  savedValue: SortPatternAnswer | null;
  checkRecord?: TaskCheckRecord;
  replayActive: boolean;
  onToggleReplay: (active: boolean) => void;
  onChange: (next: SortPatternAnswer) => void;
  onCheck: (record: TaskCheckRecord, isReplay: boolean) => void;
}

export function SortPatternTask({
  task,
  mode,
  savedValue,
  checkRecord,
  replayActive,
  onToggleReplay,
  onChange,
  onCheck,
}: SortPatternTaskProps) {
  const activeCfg = replayActive && task.replayVariant ? task.replayVariant.config : task.config;
  const activePrompt = replayActive && task.replayVariant ? task.replayVariant.prompt : task.prompt;
  const activeHint = replayActive && task.replayVariant ? task.replayVariant.hint : task.hint;
  const value: SortPatternAnswer = savedValue ?? {};

  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted) && !replayActive);

  const handleCheck = () => {
    const res = evaluateSortPattern(value, activeCfg);
    onCheck(
      {
        passed: res.passed,
        assisted,
        feedback: res.feedback.text,
        status: res.passed ? 'checked' : 'needs-revision',
      },
      replayActive,
    );
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          {activeCfg.mode === 'sort' ? 'Attribute Sort Studio' : 'Pattern Rule Studio'} (
          {task.id.toUpperCase()})
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Checked: Passed' : 'Needs Revision'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {activePrompt}
      </h3>

      {activeCfg.mode === 'sort' ? (
        <div className="stack-md">
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Tap an item card, then tap a category group for <strong>{activeCfg.attributeName}</strong>.
          </p>

          <div className="chip-palette" role="group" aria-label="Items to sort">
            {activeCfg.items.map((item) => {
              const placed = value.placements?.[item.id];
              const isSelected = selectedItemId === item.id;
              const catLabel = activeCfg.categories.find((c) => c.id === placed)?.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`choice-card ${isSelected ? 'choice-card-selected' : ''}`}
                  style={{ width: 'auto', minWidth: 160 }}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedItemId(isSelected ? null : item.id)}
                >
                  <span>
                    <strong>{item.label}</strong>
                    {catLabel && (
                      <span className="pill pill-world" style={{ marginLeft: 8 }}>
                        {catLabel}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="units-grid">
            {activeCfg.categories.map((cat) => {
              const members = activeCfg.items.filter((it) => value.placements?.[it.id] === cat.id);
              return (
                <div key={cat.id} className="flowchart-stage stack-sm">
                  <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                    <strong>{cat.label}</strong>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      disabled={!selectedItemId}
                      onClick={() => {
                        if (!selectedItemId) return;
                        onChange({
                          ...value,
                          placements: { ...(value.placements ?? {}), [selectedItemId]: cat.id },
                        });
                        setSelectedItemId(null);
                      }}
                    >
                      Place Here
                    </button>
                  </div>
                  <div className="meta-row">
                    {members.length === 0 ? (
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                        No items yet
                      </span>
                    ) : (
                      members.map((m) => (
                        <span key={m.id} className="pill pill-world">
                          {m.label}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="stack-md">
          <div className="flowchart-stage stack-sm">
            <span className="form-label">Current Pattern Sequence</span>
            <div className="meta-row">
              {activeCfg.sequence.map((tok, idx) => (
                <span key={`${tok}-${idx}`} className="pattern-tile">
                  {tok}
                </span>
              ))}
              {Array.from({ length: activeCfg.blanksCount }).map((_, idx) => (
                <span key={`blank-${idx}`} className="pattern-tile pattern-tile-blank">
                  {value.nextItems?.[idx] ?? '?'}
                </span>
              ))}
            </div>
          </div>

          <div className="stack-sm">
            <span className="form-label">Tap tiles to fill the next {activeCfg.blanksCount} slot(s)</span>
            <div className="meta-row">
              {activeCfg.choices.map((ch) => (
                <button
                  key={ch}
                  type="button"
                  className="btn btn-secondary"
                  disabled={(value.nextItems?.length ?? 0) >= activeCfg.blanksCount}
                  onClick={() =>
                    onChange({
                      ...value,
                      nextItems: [...(value.nextItems ?? []), ch],
                    })
                  }
                >
                  {ch}
                </button>
              ))}
              <button
                type="button"
                className="btn btn-secondary"
                disabled={(value.nextItems?.length ?? 0) === 0}
                onClick={() =>
                  onChange({
                    ...value,
                    nextItems: (value.nextItems ?? []).slice(0, -1),
                  })
                }
              >
                Remove Last
              </button>
            </div>
          </div>

          <div className="stack-sm">
            <span className="form-label">Choose the repeating pattern rule</span>
            <div className="choice-grid" role="radiogroup" aria-label="Pattern rules">
              {activeCfg.ruleOptions.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={value.ruleId === opt.id}
                  className={`choice-card ${value.ruleId === opt.id ? 'choice-card-selected' : ''}`}
                  onClick={() => onChange({ ...value, ruleId: opt.id })}
                >
                  <span className="choice-dot" aria-hidden="true" />
                  <span>{opt.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Answer</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onChange({})}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset</span>
        </button>
        {task.replayVariant && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onToggleReplay(!replayActive)}
          >
            <RefreshCw size={18} aria-hidden="true" />
            <span>{replayActive ? 'Back to Main' : 'Try Replay Variant'}</span>
          </button>
        )}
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
        hint={activeHint}
        hintLadder={replayActive ? undefined : task.hintLadder}
        mode={mode}
        onRevealWorkedExample={() => setAssisted(true)}
      />
    </div>
  );
}
