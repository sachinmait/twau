import { CheckCircle2, Droplets, Play, RotateCcw, StepForward } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateIrrigation,
  runIrrigationSimulation,
  type IrrigationAnswer,
} from '@/features/engines/irrigation/irrigationEngine';
import { Selective3DToggle } from '@/features/viz3d/Selective3DToggle';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { IrrigationTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface IrrigationTaskProps {
  task: IrrigationTaskConfig;
  mode: WorksheetMode;
  savedValue: IrrigationAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: IrrigationAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function IrrigationTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: IrrigationTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [visibleSteps, setVisibleSteps] = useState<number>(task.config.steps);

  const value: IrrigationAnswer = savedValue ?? {
    initialMoisture: task.config.mode === 'threshold-lab' ? 29 : 40,
    threshold: task.config.targetThreshold ?? 30,
    testedBoundary29: false,
    testedBoundary30: false,
    selectedOptionId: null,
  };

  const sim = useMemo(
    () =>
      runIrrigationSimulation({
        initialMoisture: value.initialMoisture,
        threshold: value.threshold,
        evaporationPerStep: task.config.fixedEvaporation,
        rainPerStep: task.config.fixedRain,
        pumpGainPerStep: task.config.pumpGain,
        steps: task.config.steps,
      }),
    [
      value.initialMoisture,
      value.threshold,
      task.config.fixedEvaporation,
      task.config.fixedRain,
      task.config.pumpGain,
      task.config.steps,
    ],
  );

  // Baseline naive high-threshold comparison (threshold = 65) for efficiency-compare mode
  const baselineSim = useMemo(
    () =>
      runIrrigationSimulation({
        initialMoisture: value.initialMoisture,
        threshold: 65,
        evaporationPerStep: task.config.fixedEvaporation,
        rainPerStep: task.config.fixedRain,
        pumpGainPerStep: task.config.pumpGain,
        steps: task.config.steps,
      }),
    [
      value.initialMoisture,
      task.config.fixedEvaporation,
      task.config.fixedRain,
      task.config.pumpGain,
      task.config.steps,
    ],
  );

  const shownLogs = sim.logs.slice(0, Math.max(1, visibleSteps));
  const firstStep = sim.logs[0];

  const recordRun = (nextInitial: number, nextThreshold: number, stepsToShow: number) => {
    setVisibleSteps(stepsToShow);
    const hit29 = nextThreshold === 30 && nextInitial === 29;
    const hit30 = nextThreshold === 30 && nextInitial === 30;
    onChange({
      ...value,
      initialMoisture: nextInitial,
      threshold: nextThreshold,
      testedBoundary29: value.testedBoundary29 || hit29,
      testedBoundary30: value.testedBoundary30 || hit30,
    });
  };

  const handleRunAll = () => {
    recordRun(value.initialMoisture, value.threshold, task.config.steps);
  };

  const handleStep = () => {
    const nextVisible = visibleSteps >= task.config.steps ? 1 : visibleSteps + 1;
    recordRun(value.initialMoisture, value.threshold, nextVisible);
  };

  const handleReset = () => {
    setVisibleSteps(task.config.steps);
    onChange({
      initialMoisture: task.config.mode === 'threshold-lab' ? 29 : 40,
      threshold: task.config.targetThreshold ?? 30,
      testedBoundary29: false,
      testedBoundary30: false,
      selectedOptionId: null,
    });
  };

  const handleCheck = () => {
    const res = evaluateIrrigation(value, task.config);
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
          <Droplets size={14} aria-hidden="true" />
          <span>
            {task.config.mode === 'threshold-lab'
              ? 'Moisture Variable & Threshold Simulator'
              : 'Water-Saving Simulation Lab'}{' '}
            ({task.id.toUpperCase()})
          </span>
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

      {/* Live Pseudocode Rule Box */}
      <div className="code-rule-box">
        <code>
          IF soil_moisture &lt; {value.threshold} THEN pump = ON (+{task.config.pumpGain}% moisture,
          2 L water) ELSE pump = OFF (0 L water)
        </code>
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
          Fixed environment: Evaporation −{task.config.fixedEvaporation}%/step · Rain +
          {task.config.fixedRain}%/step · Clamped 0–100%
        </span>
      </div>

      {/* Controls */}
      <div className="sim-controls-grid">
        <div className="sim-control-card stack-sm">
          <label htmlFor={`init-moisture-${task.id}`} className="form-label">
            Initial Soil Moisture: <strong>{value.initialMoisture}%</strong>
          </label>
          <input
            id={`init-moisture-${task.id}`}
            type="range"
            min={0}
            max={100}
            step={1}
            value={value.initialMoisture}
            onChange={(e) =>
              onChange({ ...value, initialMoisture: Number(e.target.value) })
            }
          />
          <div className="meta-row">
            <label htmlFor={`init-moisture-num-${task.id}`} className="sr-only">
              Exact initial soil moisture percentage
            </label>
            <input
              id={`init-moisture-num-${task.id}`}
              type="number"
              min={0}
              max={100}
              className="text-input"
              style={{ maxWidth: 100 }}
              value={value.initialMoisture}
              onChange={(e) =>
                onChange({
                  ...value,
                  initialMoisture: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                })
              }
            />
            {task.config.mode === 'threshold-lab' && (
              <>
                <button
                  type="button"
                  className={`btn ${value.testedBoundary29 ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => recordRun(29, 30, task.config.steps)}
                >
                  Test 29% {value.testedBoundary29 ? '✓' : ''}
                </button>
                <button
                  type="button"
                  className={`btn ${value.testedBoundary30 ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => recordRun(30, 30, task.config.steps)}
                >
                  Test 30% {value.testedBoundary30 ? '✓' : ''}
                </button>
              </>
            )}
          </div>
        </div>

        <div className="sim-control-card stack-sm">
          <label htmlFor={`threshold-${task.id}`} className="form-label">
            AUTO Pump Threshold (<code>&lt;</code>): <strong>{value.threshold}%</strong>
          </label>
          <input
            id={`threshold-${task.id}`}
            type="range"
            min={15}
            max={75}
            step={1}
            value={value.threshold}
            onChange={(e) => onChange({ ...value, threshold: Number(e.target.value) })}
          />
          <div className="meta-row">
            <label htmlFor={`threshold-num-${task.id}`} className="sr-only">
              Exact AUTO pump threshold percentage
            </label>
            <input
              id={`threshold-num-${task.id}`}
              type="number"
              min={15}
              max={75}
              className="text-input"
              style={{ maxWidth: 100 }}
              value={value.threshold}
              onChange={(e) =>
                onChange({
                  ...value,
                  threshold: Math.max(15, Math.min(75, Number(e.target.value) || 15)),
                })
              }
            />
            <button type="button" className="btn btn-secondary" onClick={handleStep}>
              <StepForward size={16} aria-hidden="true" />
              <span>Step ({visibleSteps}/{task.config.steps})</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={handleRunAll}>
              <Play size={16} aria-hidden="true" />
              <span>Run Full Simulation</span>
            </button>
          </div>
        </div>
      </div>

      {/* Step 1 Boundary Readout + Summary Metrics */}
      <div className="metric-strip">
        <div className="metric-tile">
          <span className="metric-label">Step 1 Condition</span>
          <strong className="metric-value">
            {firstStep ? `${firstStep.moistureBefore} < ${value.threshold}` : '—'} →{' '}
            {firstStep?.pumpOn ? 'PUMP ON' : 'PUMP OFF'}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Total Water Used</span>
          <strong className="metric-value">{sim.totalWaterLiters} L</strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Healthy Steps (25–75%)</span>
          <strong className="metric-value">
            {sim.healthySteps} / {task.config.steps}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Dry / Overwatered</span>
          <strong className="metric-value">
            {sim.drySteps} dry · {sim.overwateredSteps} high
          </strong>
        </div>
      </div>

      {task.config.mode === 'efficiency-compare' && (
        <div className="banner banner-info">
          <span>
            <strong>Scenario Comparison:</strong> Always-high threshold (65%) uses{' '}
            <strong>{baselineSim.totalWaterLiters} L</strong> ({baselineSim.healthySteps}/
            {task.config.steps} healthy, {baselineSim.overwateredSteps} overwatered). Your
            threshold ({value.threshold}%) uses <strong>{sim.totalWaterLiters} L</strong> (
            {sim.healthySteps}/{task.config.steps} healthy, {sim.overwateredSteps} overwatered) —{' '}
            <strong>
              {Math.max(0, baselineSim.totalWaterLiters - sim.totalWaterLiters)} L saved
            </strong>
            !
          </span>
        </div>
      )}

      {/* Synced SVG Moisture Chart */}
      <div
        className="chart-box"
        role="region"
        aria-label="Soil moisture across simulation steps"
        tabIndex={0}
      >
        <svg
          viewBox="0 0 480 180"
          className="sim-svg-chart"
          role="img"
          aria-label={`Line chart of soil moisture over ${shownLogs.length} steps with threshold line at ${value.threshold}%`}
        >
          {/* Healthy band 25-75% */}
          <rect x="44" y="40" width="420" height="80" fill="#dcfce7" opacity="0.55" />
          {/* Threshold dashed line */}
          <line
            x1="44"
            x2="464"
            y1={160 - value.threshold * 1.6}
            y2={160 - value.threshold * 1.6}
            stroke="#c2410c"
            strokeWidth="2"
            strokeDasharray="6 4"
          />
          <text
            x="462"
            y="14"
            textAnchor="end"
            fontSize="11"
            fill="#9a3412"
            fontWeight="700"
          >
            -- Threshold: {value.threshold}%
          </text>
          {/* Axes */}
          <line x1="44" y1="0" x2="44" y2="160" stroke="#64748b" strokeWidth="1.5" />
          <line x1="44" y1="160" x2="464" y2="160" stroke="#64748b" strokeWidth="1.5" />
          <text x="8" y="16" fontSize="10" fill="#475569">
            100%
          </text>
          <text x="14" y="84" fontSize="10" fill="#475569">
            50%
          </text>
          <text x="20" y="162" fontSize="10" fill="#475569">
            0%
          </text>

          {/* Bars per step */}
          {shownLogs.map((row, idx) => {
            const slotW = 410 / Math.max(1, task.config.steps);
            const x = 52 + idx * slotW;
            const barH = row.moistureAfter * 1.6;
            const fill =
              row.plantState === 'healthy'
                ? '#0f766e'
                : row.plantState === 'dry-stress'
                  ? '#d97706'
                  : '#2563eb';
            return (
              <g key={row.step}>
                <rect
                  x={x}
                  y={160 - barH}
                  width={Math.max(14, slotW - 12)}
                  height={barH}
                  rx="4"
                  fill={fill}
                />
                <text
                  x={x + Math.max(14, slotW - 12) / 2}
                  y={Math.max(12, 155 - barH)}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="700"
                  fill="#0f172a"
                >
                  {row.moistureAfter}%
                </text>
                <text
                  x={x + Math.max(14, slotW - 12) / 2}
                  y="174"
                  textAnchor="middle"
                  fontSize="10"
                  fill="#334155"
                >
                  S{row.step}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Optional Lazy-Loaded 3D Soil Cutaway (strictly supplementary; 2D chart & table above are complete) */}
      <Selective3DToggle
        kind="irrigation"
        moisture={firstStep?.moistureAfter ?? value.initialMoisture}
        threshold={value.threshold}
        pumpOn={Boolean(firstStep?.pumpOn)}
      />

      {/* Accessible Step-by-Step Table Equivalent */}
      <div
        className="table-scroll"
        role="region"
        aria-label="Moisture and water-use trace table"
        tabIndex={0}
      >
        <table className="data-table">
          <caption>Moisture and Water-Use Trace Table</caption>
          <thead>
            <tr>
              <th>Step</th>
              <th>Moisture Before</th>
              <th>Rule Check (&lt; {value.threshold})</th>
              <th>Pump</th>
              <th>Water (L)</th>
              <th>Moisture After</th>
              <th>Plant State</th>
            </tr>
          </thead>
          <tbody>
            {shownLogs.map((row) => (
              <tr key={row.step}>
                <td>Step {row.step}</td>
                <td>{row.moistureBefore}%</td>
                <td>
                  {row.moistureBefore} &lt; {value.threshold} is{' '}
                  <strong>{row.pumpOn ? 'TRUE' : 'FALSE'}</strong>
                </td>
                <td>{row.pumpOn ? 'ON' : 'OFF'}</td>
                <td>{row.waterUsedLiters} L</td>
                <td>{row.moistureAfter}%</td>
                <td>
                  {row.plantState === 'healthy'
                    ? 'Healthy (25–75%)'
                    : row.plantState === 'dry-stress'
                      ? 'Dry Stress (<25%)'
                      : 'Overwatered (>75%)'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Concept Verification Question */}
      <fieldset className="stack-sm" style={{ border: 'none', padding: 0, margin: 0 }}>
        <legend className="form-label">{task.config.questionPrompt}</legend>
        <div className="stack-sm">
          {task.config.questionOptions.map((opt) => {
            const selected = value.selectedOptionId === opt.id;
            return (
              <label
                key={opt.id}
                className={`choice-option ${selected ? 'choice-option-selected' : ''}`}
              >
                <input
                  type="radio"
                  name={`irrigation-q-${task.id}`}
                  checked={selected}
                  onChange={() => onChange({ ...value, selectedOptionId: opt.id })}
                />
                <span>{opt.text}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Verify Simulation & Answer</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Controls</span>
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
