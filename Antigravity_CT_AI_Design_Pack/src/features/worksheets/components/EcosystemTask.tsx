import { ArrowRight, CheckCircle2, Compass, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import {
  evaluateEcosystem,
  type EcosystemAnswer,
} from '@/features/engines/ecosystem/ecosystemEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { EcosystemTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface EcosystemTaskProps {
  task: EcosystemTaskConfig;
  mode: WorksheetMode;
  savedValue: EcosystemAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: EcosystemAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

const ROLE_BADGES: Record<string, string> = {
  producer: 'Producer',
  primary: 'Primary Consumer',
  secondary: 'Secondary Consumer',
  top: 'Top Consumer',
};

export function EcosystemTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: EcosystemTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [activeEnergyStep, setActiveEnergyStep] = useState<number | null>(null);

  const defaultPositions: Record<string, { x: number; y: number }> = {};
  task.config.actors.forEach((a, i) => {
    defaultPositions[a.id] = { x: 0, y: Math.min(task.config.gridSize - 1, i) };
  });

  const value: EcosystemAnswer = savedValue ?? {
    positions: defaultPositions,
    energyOrder: [],
  };

  const setCoord = (actorId: string, axis: 'x' | 'y', num: number) => {
    const clamped = Math.max(0, Math.min(task.config.gridSize - 1, num));
    const current = value.positions[actorId] ?? { x: 0, y: 0 };
    onChange({
      ...value,
      positions: {
        ...value.positions,
        [actorId]: { ...current, [axis]: clamped },
      },
    });
  };

  const toggleEnergyActor = (actorId: string) => {
    if (value.energyOrder.includes(actorId)) {
      onChange({
        ...value,
        energyOrder: value.energyOrder.filter((id) => id !== actorId),
      });
    } else {
      onChange({
        ...value,
        energyOrder: [...value.energyOrder, actorId],
      });
    }
  };

  const handleReset = () => {
    setActiveEnergyStep(null);
    onChange({
      positions: defaultPositions,
      energyOrder: [],
    });
  };

  const handleCheck = () => {
    const res = evaluateEcosystem(value, task.config);
    if (res.passed) {
      setActiveEnergyStep(value.energyOrder.length - 1);
    }
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const size = task.config.gridSize;
  const rowsTopToBottom = Array.from({ length: size }, (_, i) => size - 1 - i);
  const cols = Array.from({ length: size }, (_, i) => i);

  const actorById = Object.fromEntries(task.config.actors.map((a) => [a.id, a]));

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <Compass size={14} aria-hidden="true" />
          <span>Ecosystem Coordinate & Energy Lab ({task.id.toUpperCase()})</span>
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

      <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
        {task.config.coordinateNote}
      </p>

      <div className="grid-workbench">
        {/* Coordinate Grid (Cartesian: X left->right, Y bottom->top) */}
        <div className="stack-sm">
          <div
            className="eco-grid-wrap"
            role="region"
            aria-label="Ecosystem Cartesian coordinate plane"
            tabIndex={0}
          >
            <div
              className="eco-grid"
              style={{ gridTemplateColumns: `36px repeat(${size}, minmax(52px, 1fr))` }}
            >
              {rowsTopToBottom.map((y) => (
                <div key={`row-${y}`} style={{ display: 'contents' }}>
                  <div className="eco-axis-label" aria-hidden="true">
                    y={y}
                  </div>
                  {cols.map((x) => {
                    const here = task.config.actors.filter((a) => {
                      const p = value.positions[a.id];
                      return p && p.x === x && p.y === y;
                    });
                    const targetHere = task.config.actors.find(
                      (a) => a.targetX === x && a.targetY === y,
                    );
                    const isHighlighted =
                      activeEnergyStep !== null &&
                      here.some((a) => a.id === value.energyOrder[activeEnergyStep]);
                    return (
                      <div
                        key={`cell-${x}-${y}`}
                        className={`eco-cell ${here.length > 0 ? 'eco-cell-occupied' : ''} ${
                          isHighlighted ? 'eco-cell-active' : ''
                        }`}
                      >
                        <span className="eco-coord-tag">
                          ({x},{y})
                        </span>
                        {here.length > 0 ? (
                          <div className="eco-cell-actors">
                            {here.map((a) => (
                              <span key={a.id} className="eco-actor-chip">
                                {a.name}
                              </span>
                            ))}
                          </div>
                        ) : targetHere ? (
                          <span className="eco-target-hint">Goal: {targetHere.name}</span>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
              <div className="eco-axis-label" aria-hidden="true">
                (X,Y)
              </div>
              {cols.map((x) => (
                <div key={`col-${x}`} className="eco-axis-label" aria-hidden="true">
                  x={x}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Accessible X/Y Coordinate Table Controls */}
        <div className="stack-sm">
          <h4 style={{ marginBottom: 0 }}>1. Place Each Organism at Its (X, Y) Coordinate</h4>
          {task.config.actors.map((actor) => {
            const pos = value.positions[actor.id] ?? { x: 0, y: 0 };
            return (
              <div key={actor.id} className="eco-control-row">
                <div>
                  <strong>{actor.name}</strong>
                  <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                    {ROLE_BADGES[actor.role] ?? actor.role} · Target: ({actor.targetX},{' '}
                    {actor.targetY})
                  </div>
                </div>
                <div className="meta-row">
                  <label className="eco-select-label">
                    <span>X</span>
                    <select
                      className="select-input"
                      aria-label={`${actor.name} X coordinate`}
                      value={pos.x}
                      onChange={(e) => setCoord(actor.id, 'x', Number(e.target.value))}
                    >
                      {cols.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="eco-select-label">
                    <span>Y</span>
                    <select
                      className="select-input"
                      aria-label={`${actor.name} Y coordinate`}
                      value={pos.y}
                      onChange={(e) => setCoord(actor.id, 'y', Number(e.target.value))}
                    >
                      {cols.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Energy Flow Chain Builder */}
      <div className="stack-sm">
        <h4 style={{ marginBottom: 0 }}>
          2. Trace Energy Flow (Tap from Food Source → Consumer)
        </h4>
        <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
          In science food chains, arrows point in the direction energy travels (from the organism
          eaten to the organism that eats it).
        </p>

        <div className="chip-palette">
          {task.config.actors.map((actor) => {
            const idx = value.energyOrder.indexOf(actor.id);
            const selected = idx !== -1;
            return (
              <button
                key={actor.id}
                type="button"
                className={`btn ${selected ? 'btn-primary' : 'btn-secondary'}`}
                aria-pressed={selected}
                onClick={() => toggleEnergyActor(actor.id)}
              >
                <span>
                  {selected ? `${idx + 1}. ${actor.name}` : `Add ${actor.name}`}
                </span>
              </button>
            );
          })}
        </div>

        <div className="eco-chain-preview" aria-live="polite">
          {value.energyOrder.length === 0 ? (
            <span style={{ color: 'var(--ink-secondary)', fontSize: 'var(--text-sm)' }}>
              Tap organisms above in order of energy flow...
            </span>
          ) : (
            <div className="meta-row">
              {value.energyOrder.map((id, idx) => {
                const actor = actorById[id];
                const pos = value.positions[id];
                return (
                  <span key={id} className="meta-row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className={`pill ${activeEnergyStep === idx ? 'pill-ok' : 'pill-world'}`}
                      onClick={() => setActiveEnergyStep(idx)}
                      style={{ cursor: 'pointer' }}
                    >
                      {idx + 1}. {actor?.name ?? id} {pos ? `(${pos.x},${pos.y})` : ''}
                    </button>
                    {idx < value.energyOrder.length - 1 && (
                      <ArrowRight size={16} aria-hidden="true" />
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Coordinates & Energy Flow</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Lab</span>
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
