import { AlertTriangle, CheckCircle2, Play, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateTraffic,
  isTrafficPhaseConflict,
  simulateTrafficPhases,
  type PedestrianLight,
  type TrafficPhase,
  type VehicleLight,
} from '@/features/engines/traffic/trafficEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { TrafficTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface TrafficTaskProps {
  task: TrafficTaskConfig;
  mode: WorksheetMode;
  savedValue: TrafficPhase[] | null;
  checkRecord?: TaskCheckRecord;
  onChange: (phases: TrafficPhase[]) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

const DEFAULT_PHASES: TrafficPhase[] = [
  { vehicle: 'green', pedestrian: 'wait' },
  { vehicle: 'green', pedestrian: 'walk' }, // Intentional starting conflict for learners to debug!
  { vehicle: 'red', pedestrian: 'wait' },
  { vehicle: 'green', pedestrian: 'wait' },
];

export function TrafficTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: TrafficTaskProps) {
  const phases = savedValue && savedValue.length > 0 ? savedValue : DEFAULT_PHASES;
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [ranSim, setRanSim] = useState(false);

  const sim = useMemo(() => simulateTrafficPhases(phases), [phases]);

  const updatePhase = (
    idx: number,
    patch: Partial<{ vehicle: VehicleLight; pedestrian: PedestrianLight }>,
  ) => {
    const next = phases.map((p, i) => (i === idx ? { ...p, ...patch } : p));
    onChange(next);
  };

  const handleRun = () => {
    setRanSim(true);
    const res = evaluateTraffic(phases, task.config);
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
        <span className="pill pill-world">Traffic Crossing Simulator ({task.id.toUpperCase()})</span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Safe Sequence Verified' : 'Safety Fix Needed'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="banner banner-info">
        <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{task.config.disclaimer}</span>
      </div>

      <div className="units-grid">
        {phases.map((phase, idx) => {
          const conflict = isTrafficPhaseConflict(phase);
          return (
            <div
              key={idx}
              className="flowchart-stage stack-sm"
              style={{
                borderColor: conflict ? 'var(--status-warn)' : undefined,
              }}
            >
              <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                <strong>Phase {idx + 1}</strong>
                <span className={`pill ${conflict ? 'pill-warn' : 'pill-ok'}`}>
                  {conflict ? 'CONFLICT!' : 'Safe state'}
                </span>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor={`traffic-v-${task.id}-${idx}`} className="form-label">
                  Vehicle Light
                </label>
                <select
                  id={`traffic-v-${task.id}-${idx}`}
                  className="select-input"
                  value={phase.vehicle}
                  onChange={(e) =>
                    updatePhase(idx, { vehicle: e.target.value as VehicleLight })
                  }
                >
                  <option value="green">GREEN (Go)</option>
                  <option value="amber">AMBER (Slow / Prepare to Stop)</option>
                  <option value="red">RED (Stop)</option>
                </select>
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label htmlFor={`traffic-p-${task.id}-${idx}`} className="form-label">
                  Pedestrian Signal
                </label>
                <select
                  id={`traffic-p-${task.id}-${idx}`}
                  className="select-input"
                  value={phase.pedestrian}
                  onChange={(e) =>
                    updatePhase(idx, { pedestrian: e.target.value as PedestrianLight })
                  }
                >
                  <option value="wait">WAIT</option>
                  <option value="walk">WALK</option>
                </select>
              </div>
            </div>
          );
        })}
      </div>

      {ranSim && (
        <div className="flowchart-stage stack-sm">
          <strong>Pedestrian Request Simulation Log:</strong>
          <ol style={{ margin: 0, paddingLeft: 20 }}>
            {sim.log.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ol>
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleRun}>
          <Play size={18} aria-hidden="true" />
          <span>Test Pedestrian Request</span>
        </button>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setRanSim(false);
            onChange(DEFAULT_PHASES);
          }}
        >
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Phases</span>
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
