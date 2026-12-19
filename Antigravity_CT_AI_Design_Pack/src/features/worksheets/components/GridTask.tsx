import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Play,
  RefreshCw,
  RotateCcw,
  StepForward,
  Trash2,
  Undo2,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  DIRECTION_LABELS,
  gridEngine,
  runGridProgram,
  type GridDirection,
  type GridState,
} from '@/features/engines/grid/gridEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { GridTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface GridTaskProps {
  task: GridTaskConfig;
  mode: WorksheetMode;
  savedCommands: GridDirection[] | null;
  checkRecord?: TaskCheckRecord;
  replayActive: boolean;
  onToggleReplay: (active: boolean) => void;
  onChange: (commands: GridDirection[]) => void;
  onCheck: (record: TaskCheckRecord, isReplay: boolean) => void;
}

const ARROW_SYMBOL: Record<GridDirection, string> = {
  up: '↑',
  down: '↓',
  left: '←',
  right: '→',
};

export function GridTask({
  task,
  mode,
  savedCommands,
  checkRecord,
  replayActive,
  onToggleReplay,
  onChange,
  onCheck,
}: GridTaskProps) {
  const activeGrid = replayActive && task.replayVariant ? task.replayVariant.grid : task.grid;
  const activePrompt = replayActive && task.replayVariant ? task.replayVariant.prompt : task.prompt;
  const activeHint = replayActive && task.replayVariant ? task.replayVariant.hint : task.hint;

  const [engineState, setEngineState] = useState<GridState>(() => {
    const base = gridEngine.init(activeGrid, 1);
    if (savedCommands && Array.isArray(savedCommands)) {
      return { ...base, commands: [...savedCommands] };
    }
    return base;
  });

  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted) && !replayActive);
  const [liveStatus, setLiveStatus] = useState('');

  useEffect(() => {
    const base = gridEngine.init(activeGrid, 1);
    if (savedCommands && Array.isArray(savedCommands)) {
      setEngineState({ ...base, commands: [...savedCommands] });
    } else {
      setEngineState(base);
    }
    if (replayActive) setAssisted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [replayActive, task.id]);

  const currentRun = useMemo(
    () =>
      runGridProgram(
        engineState.commands,
        activeGrid,
        engineState.hasRun ? engineState.stepCursor : 0,
      ),
    [engineState.commands, engineState.hasRun, engineState.stepCursor, activeGrid],
  );

  const visitedKeys = useMemo(() => {
    const set = new Set<string>([`${activeGrid.start.x},${activeGrid.start.y}`]);
    for (const step of currentRun.trace) {
      if (step.outcome === 'moved' || step.outcome === 'reached-goal') {
        set.add(`${step.to.x},${step.to.y}`);
      }
    }
    return set;
  }, [currentRun.trace, activeGrid.start]);

  const dispatch = (action: Parameters<typeof gridEngine.reduce>[1], announce?: string) => {
    const next = gridEngine.reduce(engineState, action);
    setEngineState(next);
    if (next.commands !== engineState.commands) {
      onChange(next.commands);
    }
    if (announce) setLiveStatus(announce);
  };

  const handleAdd = (direction: GridDirection) => {
    dispatch(
      { type: 'ADD_COMMAND', direction, maxSteps: activeGrid.maxSteps },
      `Added ${DIRECTION_LABELS[direction]} arrow.`,
    );
  };

  const handleRunAndCheck = () => {
    dispatch({ type: 'RUN_ALL', config: activeGrid });
    const result = gridEngine.evaluate(engineState, activeGrid);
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
              : `Garden Grid Lab (${task.id.toUpperCase()})`}
          </span>
          <span className="pill">
            Steps: {engineState.commands.length} / {activeGrid.maxSteps}
          </span>
        </div>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed
              ? checkRecord.assisted
                ? 'Checked (Assisted)'
                : 'Goal Reached!'
              : 'Needs Debugging'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {activePrompt}
      </h3>

      <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
        Coordinate rule: Column <strong>x</strong> increases to the right (0–{activeGrid.width - 1});
        Row <strong>y</strong> increases downward (0–{activeGrid.height - 1}).
      </p>

      <div className="grid-workbench">
        {/* Visual Garden Grid */}
        <div className="grid-board-wrap">
          <div
            className="garden-grid"
            style={{
              gridTemplateColumns: `repeat(${activeGrid.width}, minmax(64px, 1fr))`,
            }}
            role="img"
            aria-label={`Garden grid ${activeGrid.width} columns by ${activeGrid.height} rows. Robot currently at (${currentRun.position.x}, ${currentRun.position.y}). Goal at (${activeGrid.goal.x}, ${activeGrid.goal.y}).`}
          >
            {Array.from({ length: activeGrid.height }).map((_, y) =>
              Array.from({ length: activeGrid.width }).map((__, x) => {
                const isRobot = currentRun.position.x === x && currentRun.position.y === y;
                const isStart = activeGrid.start.x === x && activeGrid.start.y === y;
                const isGoal = activeGrid.goal.x === x && activeGrid.goal.y === y;
                const isObs = activeGrid.obstacles.some((o) => o.x === x && o.y === y);
                const isVisited = visitedKeys.has(`${x},${y}`);
                const collisionHere =
                  currentRun.status === 'hit-obstacle' &&
                  currentRun.trace[currentRun.failedStepIndex ?? -1]?.to.x === x &&
                  currentRun.trace[currentRun.failedStepIndex ?? -1]?.to.y === y;

                return (
                  <div
                    key={`${x}-${y}`}
                    className={`garden-cell ${isObs ? 'garden-cell-obstacle' : ''} ${
                      isGoal ? 'garden-cell-goal' : ''
                    } ${isVisited && !isObs ? 'garden-cell-visited' : ''} ${
                      collisionHere ? 'garden-cell-collision' : ''
                    }`}
                  >
                    <span className="garden-coord">
                      ({x},{y})
                    </span>
                    <div className="garden-token">
                      {isRobot && (
                        <span className="token-robot" title="Kiko Robot">
                          🐢
                        </span>
                      )}
                      {!isRobot && isObs && (
                        <span className="token-obs" title={activeGrid.obstacleLabel ?? 'Obstacle'}>
                          🪨
                        </span>
                      )}
                      {!isRobot && isGoal && (
                        <span className="token-goal" title={activeGrid.goalLabel ?? 'Goal'}>
                          🌻
                        </span>
                      )}
                      {!isRobot && isStart && !isGoal && (
                        <span className="token-label">{activeGrid.startLabel ?? 'Start'}</span>
                      )}
                      {isRobot && isGoal && <span className="token-label">Goal!</span>}
                    </div>
                  </div>
                );
              }),
            )}
          </div>
        </div>

        {/* Arrow Controls & Command Tape */}
        <div className="stack-sm">
          <div className="stack-sm">
            <span className="form-label">Add direction arrows</span>
            <div className="direction-pad" role="group" aria-label="Direction commands">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleAdd('up')}
                disabled={engineState.commands.length >= activeGrid.maxSteps}
              >
                <ArrowUp size={18} aria-hidden="true" />
                <span>Up</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleAdd('down')}
                disabled={engineState.commands.length >= activeGrid.maxSteps}
              >
                <ArrowDown size={18} aria-hidden="true" />
                <span>Down</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleAdd('left')}
                disabled={engineState.commands.length >= activeGrid.maxSteps}
              >
                <ArrowLeft size={18} aria-hidden="true" />
                <span>Left</span>
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => handleAdd('right')}
                disabled={engineState.commands.length >= activeGrid.maxSteps}
              >
                <ArrowRight size={18} aria-hidden="true" />
                <span>Right</span>
              </button>
            </div>
          </div>

          <div className="stack-sm">
            <span className="form-label">Your arrow program</span>
            {engineState.commands.length === 0 ? (
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
                No arrows added yet. Tap Up, Down, Left, or Right above.
              </p>
            ) : (
              <ol className="command-tape" aria-label="Programmed arrow sequence">
                {engineState.commands.map((cmd, idx) => {
                  const isCurrentStep = engineState.hasRun && idx === currentRun.trace.length - 1;
                  const isFailedStep = engineState.hasRun && idx === currentRun.failedStepIndex;
                  return (
                    <li
                      key={`${cmd}-${idx}`}
                      className={`command-chip ${isCurrentStep ? 'command-chip-active' : ''} ${
                        isFailedStep ? 'command-chip-error' : ''
                      }`}
                    >
                      <span>
                        {idx + 1}. {ARROW_SYMBOL[cmd]} {DIRECTION_LABELS[cmd]}
                      </span>
                      <button
                        type="button"
                        className="chip-remove"
                        aria-label={`Remove step ${idx + 1} (${DIRECTION_LABELS[cmd]})`}
                        onClick={() =>
                          dispatch(
                            { type: 'REMOVE_COMMAND', index: idx },
                            `Removed step ${idx + 1}.`,
                          )
                        }
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>

          <div className="meta-row">
            <button type="button" className="btn btn-primary" onClick={handleRunAndCheck}>
              <Play size={18} aria-hidden="true" />
              <span>Run &amp; Check Path</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={engineState.commands.length === 0}
              onClick={() =>
                dispatch({ type: 'STEP_FORWARD', config: activeGrid }, 'Stepped forward one move.')
              }
            >
              <StepForward size={18} aria-hidden="true" />
              <span>Step 1 Move</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={engineState.history.length === 0}
              onClick={() => dispatch({ type: 'UNDO' }, 'Undid last arrow edit.')}
            >
              <Undo2 size={18} aria-hidden="true" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={engineState.commands.length === 0}
              onClick={() => dispatch({ type: 'CLEAR_COMMANDS' }, 'Cleared arrow program.')}
            >
              <RotateCcw size={18} aria-hidden="true" />
              <span>Clear</span>
            </button>
            {task.replayVariant && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onToggleReplay(!replayActive)}
              >
                <RefreshCw size={18} aria-hidden="true" />
                <span>{replayActive ? 'Back to Main Maze' : 'Try Replay Maze'}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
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

      {/* Accessible Coordinate Trace Table */}
      {currentRun.trace.length > 0 && (
        <div className="trace-table-wrap">
          <table className="data-table">
            <caption>Step-by-step coordinate trace</caption>
            <thead>
              <tr>
                <th scope="col">Step</th>
                <th scope="col">Arrow</th>
                <th scope="col">From</th>
                <th scope="col">To</th>
                <th scope="col">Result</th>
              </tr>
            </thead>
            <tbody>
              {currentRun.trace.map((step) => (
                <tr key={step.stepNumber}>
                  <td>{step.stepNumber}</td>
                  <td>
                    {ARROW_SYMBOL[step.command]} {DIRECTION_LABELS[step.command]}
                  </td>
                  <td>
                    ({step.from.x}, {step.from.y})
                  </td>
                  <td>
                    ({step.to.x}, {step.to.y})
                  </td>
                  <td>
                    {step.outcome === 'reached-goal'
                      ? 'Reached goal!'
                      : step.outcome === 'hit-obstacle'
                        ? `Bumped ${activeGrid.obstacleLabel ?? 'obstacle'}`
                        : step.outcome === 'out-of-bounds'
                          ? 'Outside grid'
                          : 'Moved safely'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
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
