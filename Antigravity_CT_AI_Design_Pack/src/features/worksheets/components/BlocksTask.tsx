import { CheckCircle2, Play, RefreshCw, RotateCcw, Trash2, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildAstFromProgram,
  evaluateBlocksProgram,
  executeBlockAst,
  type BlocksProgramAnswer,
} from '@/features/engines/blocks/blocksEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { BlocksTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface BlocksTaskProps {
  task: BlocksTaskConfig;
  mode: WorksheetMode;
  savedValue: BlocksProgramAnswer | null;
  checkRecord?: TaskCheckRecord;
  replayActive: boolean;
  onToggleReplay: (active: boolean) => void;
  onChange: (next: BlocksProgramAnswer) => void;
  onCheck: (record: TaskCheckRecord, isReplay: boolean) => void;
}

export function BlocksTask({
  task,
  mode,
  savedValue,
  checkRecord,
  replayActive,
  onToggleReplay,
  onChange,
  onCheck,
}: BlocksTaskProps) {
  const activeCfg = replayActive && task.replayVariant ? task.replayVariant.config : task.config;
  const activePrompt = replayActive && task.replayVariant ? task.replayVariant.prompt : task.prompt;
  const activeHint = replayActive && task.replayVariant ? task.replayVariant.hint : task.hint;

  const defaultProgram: BlocksProgramAnswer = {
    eventKey: activeCfg.availableEvents?.[0]?.id ?? '',
    useRepeat: activeCfg.mode === 'loop',
    repeatCount: 1,
    useIfElse: activeCfg.mode === 'conditional',
    conditionKey: activeCfg.availableConditions?.[0]?.id ?? '',
    mainActions: [],
    elseActions: [],
  };

  const value = savedValue ?? defaultProgram;
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted) && !replayActive);
  const [showTraces, setShowTraces] = useState(false);

  const actionLabels = useMemo(
    () => Object.fromEntries(activeCfg.availableActions.map((a) => [a.id, a.label])),
    [activeCfg.availableActions],
  );

  const traces = useMemo(() => {
    const ast = buildAstFromProgram(value, actionLabels);
    return activeCfg.scenarios.map((sc) => ({
      scenario: sc,
      result: executeBlockAst(ast, sc, activeCfg.maxStepsBudget ?? 100),
    }));
  }, [value, actionLabels, activeCfg]);

  const handleRun = () => {
    setShowTraces(true);
    const res = evaluateBlocksProgram(value, activeCfg);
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
        <span className="pill pill-world">Visual Logic Blocks ({task.id.toUpperCase()})</span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'All Traces Passed' : 'Needs Debugging'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {activePrompt}
      </h3>

      <div className="flowchart-stage stack-md">
        {activeCfg.availableEvents && activeCfg.availableEvents.length > 0 && (
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`blk-event-${task.id}`} className="form-label">
              Event Trigger Block
            </label>
            <select
              id={`blk-event-${task.id}`}
              className="select-input"
              value={value.eventKey}
              onChange={(e) => onChange({ ...value, eventKey: e.target.value })}
            >
              {activeCfg.availableEvents.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeCfg.mode === 'loop' && (
          <div className="meta-row">
            <label className="checkbox-row" style={{ margin: 0 }}>
              <input
                type="checkbox"
                checked={value.useRepeat}
                onChange={(e) => onChange({ ...value, useRepeat: e.target.checked })}
              />
              <span>Wrap inside Repeat Loop</span>
            </label>
            {value.useRepeat && (
              <div className="meta-row">
                <label htmlFor={`blk-rep-${task.id}`} className="form-label">
                  Repeat times:
                </label>
                <input
                  id={`blk-rep-${task.id}`}
                  type="number"
                  min={1}
                  max={activeCfg.maxRepeatCount ?? 20}
                  className="text-input"
                  style={{ width: 96 }}
                  value={value.repeatCount}
                  onChange={(e) =>
                    onChange({
                      ...value,
                      repeatCount: Math.max(1, Math.min(activeCfg.maxRepeatCount ?? 20, Number(e.target.value) || 1)),
                    })
                  }
                />
              </div>
            )}
          </div>
        )}

        {activeCfg.mode === 'conditional' &&
          activeCfg.availableConditions &&
          activeCfg.availableConditions.length > 0 && (
            <div className="form-field" style={{ marginBottom: 0 }}>
              <label htmlFor={`blk-cond-${task.id}`} className="form-label">
                IF Condition
              </label>
              <select
                id={`blk-cond-${task.id}`}
                className="select-input"
                value={value.conditionKey}
                onChange={(e) =>
                  onChange({ ...value, useIfElse: true, conditionKey: e.target.value })
                }
              >
                {activeCfg.availableConditions.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
          )}

        {/* Main / THEN action builder */}
        <div className="stack-sm">
          <span className="form-label">
            {value.useIfElse ? 'THEN actions (when condition is TRUE)' : 'Action blocks to run'}
          </span>
          <div className="meta-row">
            {activeCfg.availableActions.map((act) => (
              <button
                key={act.id}
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  onChange({ ...value, mainActions: [...value.mainActions, act.id] })
                }
              >
                + {act.label}
              </button>
            ))}
          </div>
          <ol className="command-tape">
            {value.mainActions.length === 0 ? (
              <li style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                No blocks added yet.
              </li>
            ) : (
              value.mainActions.map((id, idx) => (
                <li key={`${id}-${idx}`} className="command-chip">
                  <span>
                    {idx + 1}. {actionLabels[id] ?? id}
                  </span>
                  <button
                    type="button"
                    className="chip-remove"
                    aria-label={`Remove block ${idx + 1}`}
                    onClick={() =>
                      onChange({
                        ...value,
                        mainActions: value.mainActions.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={14} aria-hidden="true" />
                  </button>
                </li>
              ))
            )}
          </ol>
        </div>

        {/* ELSE action builder when conditional */}
        {value.useIfElse && (
          <div className="stack-sm">
            <span className="form-label">ELSE actions (when condition is FALSE)</span>
            <div className="meta-row">
              {activeCfg.availableActions.map((act) => (
                <button
                  key={`else-${act.id}`}
                  type="button"
                  className="btn btn-secondary"
                  onClick={() =>
                    onChange({ ...value, elseActions: [...value.elseActions, act.id] })
                  }
                >
                  + {act.label}
                </button>
              ))}
            </div>
            <ol className="command-tape">
              {value.elseActions.length === 0 ? (
                <li style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  No ELSE blocks added yet.
                </li>
              ) : (
                value.elseActions.map((id, idx) => (
                  <li key={`else-${id}-${idx}`} className="command-chip">
                    <span>
                      {idx + 1}. {actionLabels[id] ?? id}
                    </span>
                    <button
                      type="button"
                      className="chip-remove"
                      aria-label={`Remove ELSE block ${idx + 1}`}
                      onClick={() =>
                        onChange({
                          ...value,
                          elseActions: value.elseActions.filter((_, i) => i !== idx),
                        })
                      }
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </li>
                ))
              )}
            </ol>
          </div>
        )}
      </div>

      {/* Trace Output Table */}
      {showTraces && (
        <div className="trace-table-wrap">
          <table className="data-table">
            <caption>Computed Execution Trace (Safe Bounded Interpreter)</caption>
            <thead>
              <tr>
                <th scope="col">Test Scenario</th>
                <th scope="col">Your Block Trace</th>
                <th scope="col">Steps</th>
              </tr>
            </thead>
            <tbody>
              {traces.map(({ scenario, result }) => (
                <tr key={scenario.id}>
                  <td>{scenario.label}</td>
                  <td>
                    {result.trace.map((id) => actionLabels[id] ?? id).join(' → ') || '(no output)'}
                  </td>
                  <td>{result.trace.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleRun}>
          <Play size={18} aria-hidden="true" />
          <span>Run &amp; Check Blocks</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setShowTraces(false);
            onChange(defaultProgram);
          }}
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Blocks</span>
        </button>
        {task.replayVariant && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setShowTraces(false);
              onToggleReplay(!replayActive);
            }}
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
