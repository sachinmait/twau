import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  GripVertical,
  RefreshCw,
  RotateCcw,
  Undo2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  sequenceEngine,
  type SequenceConfig,
  type SequenceState,
} from '@/features/engines/sequence/sequenceEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { ReorderTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface ReorderTaskProps {
  task: ReorderTaskConfig;
  mode: WorksheetMode;
  savedOrder: string[] | null;
  checkRecord?: TaskCheckRecord;
  replayActive: boolean;
  onToggleReplay: (active: boolean) => void;
  onChange: (order: string[]) => void;
  onCheck: (record: TaskCheckRecord, isReplay: boolean) => void;
}

export function ReorderTask({
  task,
  mode,
  savedOrder,
  checkRecord,
  replayActive,
  onToggleReplay,
  onChange,
  onCheck,
}: ReorderTaskProps) {
  const activeConfig = useMemo<SequenceConfig>(() => {
    const src = replayActive && task.replayVariant ? task.replayVariant : task;
    return {
      cards: src.cards,
      requiresBefore: src.requiresBefore,
      expectedOrder: src.expectedOrder,
      allowCycleRotation: src.allowCycleRotation,
      initialOrder: src.initialOrder,
      feedback: src.feedback,
    };
  }, [task, replayActive]);

  const activePrompt = replayActive && task.replayVariant ? task.replayVariant.prompt : task.prompt;
  const activeHint = replayActive && task.replayVariant ? task.replayVariant.hint : task.hint;
  const seed = replayActive ? 2026 : 101;

  const [engineState, setEngineState] = useState<SequenceState>(() => {
    const base = sequenceEngine.init(activeConfig, seed);
    if (
      savedOrder &&
      savedOrder.length === activeConfig.cards.length &&
      savedOrder.every((id) => activeConfig.cards.some((c) => c.id === id))
    ) {
      return { ...base, order: [...savedOrder] };
    }
    return base;
  });

  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted) && !replayActive);
  const [liveStatus, setLiveStatus] = useState('');

  // Re-initialize cleanly when switching between main task and replay variant
  useEffect(() => {
    const base = sequenceEngine.init(activeConfig, seed);
    if (
      savedOrder &&
      savedOrder.length === activeConfig.cards.length &&
      savedOrder.every((id) => activeConfig.cards.some((c) => c.id === id))
    ) {
      setEngineState({ ...base, order: [...savedOrder] });
    } else {
      setEngineState(base);
    }
    if (replayActive) {
      setAssisted(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayActive, task.id]);

  const cardById = useMemo(
    () => new Map(activeConfig.cards.map((c) => [c.id, c])),
    [activeConfig.cards],
  );

  const dispatch = (action: Parameters<typeof sequenceEngine.reduce>[1], announce?: string) => {
    const next = sequenceEngine.reduce(engineState, action);
    setEngineState(next);
    if (next.order !== engineState.order) {
      onChange(next.order);
    }
    if (announce) setLiveStatus(announce);
  };

  const handleCheck = () => {
    const result = sequenceEngine.evaluate(engineState, activeConfig);
    onCheck(
      {
        passed: result.passed,
        assisted,
        feedback: result.feedback.text,
        status: result.passed ? 'checked' : 'needs-revision',
      },
      replayActive,
    );
    setLiveStatus(result.feedback.text);
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="sr-only" role="status" aria-live="polite">
        {liveStatus}
      </div>

      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <div className="meta-row">
          <span className="pill pill-world">
            {replayActive && task.replayVariant
              ? task.replayVariant.label
              : `Sequence Lab (${task.id.toUpperCase()})`}
          </span>
          {activeConfig.requiresBefore && (
            <span className="pill">Multiple valid orders accepted</span>
          )}
          {activeConfig.allowCycleRotation && (
            <span className="pill">Cycle rotations accepted</span>
          )}
        </div>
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
        {activePrompt}
      </h3>

      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
        Move cards using <strong>Up / Down</strong> buttons, <strong>tap two cards to swap</strong>,
        use <strong>Arrow keys</strong> when focused, or drag with a pointer.
      </p>

      <ol className="reorder-list" aria-label="Ordered step cards">
        {engineState.order.map((cardId, idx) => {
          const card = cardById.get(cardId);
          if (!card) return null;
          const isSelected = engineState.selectedIndex === idx;
          return (
            <li
              key={card.id}
              className={`reorder-item ${isSelected ? 'reorder-item-selected' : ''}`}
              draggable
              onDragStart={() => setDragIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex !== null && dragIndex !== idx) {
                  dispatch(
                    { type: 'MOVE_ITEM', fromIndex: dragIndex, toIndex: idx },
                    `Moved "${cardById.get(engineState.order[dragIndex]!)?.text ?? ''}" to Step ${idx + 1}.`,
                  );
                }
                setDragIndex(null);
              }}
              onDragEnd={() => setDragIndex(null)}
            >
              <button
                type="button"
                className="reorder-select-btn"
                aria-pressed={isSelected}
                onClick={() =>
                  dispatch(
                    { type: 'TAP_SELECT_OR_SWAP', index: idx },
                    isSelected
                      ? `Deselected Step ${idx + 1}.`
                      : engineState.selectedIndex === null
                        ? `Selected Step ${idx + 1}: ${card.text}. Tap another card to swap.`
                        : `Swapped cards at Step ${engineState.selectedIndex + 1} and Step ${idx + 1}.`,
                  )
                }
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp' && idx > 0) {
                    e.preventDefault();
                    dispatch(
                      { type: 'MOVE_BY', index: idx, delta: -1 },
                      `Moved "${card.text}" up to Step ${idx}.`,
                    );
                  } else if (e.key === 'ArrowDown' && idx < engineState.order.length - 1) {
                    e.preventDefault();
                    dispatch(
                      { type: 'MOVE_BY', index: idx, delta: 1 },
                      `Moved "${card.text}" down to Step ${idx + 2}.`,
                    );
                  }
                }}
              >
                <GripVertical size={18} aria-hidden="true" className="reorder-grip" />
                <span className="step-badge" aria-hidden="true">
                  {idx + 1}
                </span>
                <span className="reorder-card-text">{card.text}</span>
              </button>

              <div className="reorder-controls">
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Move Step ${idx + 1} (${card.text}) up`}
                  disabled={idx === 0}
                  onClick={() =>
                    dispatch(
                      { type: 'MOVE_BY', index: idx, delta: -1 },
                      `Moved "${card.text}" up to Step ${idx}.`,
                    )
                  }
                >
                  <ArrowUp size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  aria-label={`Move Step ${idx + 1} (${card.text}) down`}
                  disabled={idx === engineState.order.length - 1}
                  onClick={() =>
                    dispatch(
                      { type: 'MOVE_BY', index: idx, delta: 1 },
                      `Moved "${card.text}" down to Step ${idx + 2}.`,
                    )
                  }
                >
                  <ArrowDown size={18} aria-hidden="true" />
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Sequence</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          disabled={engineState.history.length === 0}
          onClick={() => dispatch({ type: 'UNDO' }, 'Undid last card move.')}
        >
          <Undo2 size={18} aria-hidden="true" />
          <span>Undo</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() =>
            dispatch({ type: 'RESET', config: activeConfig, seed }, 'Reset cards to starting order.')
          }
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Cards</span>
        </button>
        {task.replayVariant && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onToggleReplay(!replayActive)}
          >
            <RefreshCw size={18} aria-hidden="true" />
            <span>{replayActive ? 'Back to Main Challenge' : 'Try Replay Variant'}</span>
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
            <CheckCircle2 size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          ) : (
            <XCircle size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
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
