import { CheckCircle2, Cpu, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  computeWeightedVote,
  evaluateNeural,
  type NeuralAnswer,
} from '@/features/engines/neural/neuralEngine';
import { Selective3DToggle } from '@/features/viz3d/Selective3DToggle';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { NeuralTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface NeuralTaskProps {
  task: NeuralTaskConfig;
  mode: WorksheetMode;
  savedValue: NeuralAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: NeuralAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function NeuralTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: NeuralTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const defaults = useMemo(() => {
    const values: Record<string, number> = {};
    const weights: Record<string, number> = {};
    for (const inp of task.config.inputs) {
      values[inp.id] = inp.defaultValue;
      weights[inp.id] = inp.defaultWeight;
    }
    return { values, weights };
  }, [task.config.inputs]);

  const value: NeuralAnswer = savedValue ?? {
    values: defaults.values,
    weights: defaults.weights,
    weightAdjusted: false,
    selectedOptionId: null,
  };

  const comp = useMemo(
    () =>
      computeWeightedVote(
        task.config.inputs.map((inp) => ({
          id: inp.id,
          label: inp.label,
          x: value.values[inp.id] ?? inp.defaultValue,
          w: value.weights[inp.id] ?? inp.defaultWeight,
        })),
        task.config.bias,
        task.config.threshold,
      ),
    [task.config.inputs, task.config.bias, task.config.threshold, value.values, value.weights],
  );

  const toggleInput = (id: string) => {
    const curr = value.values[id] ?? 0;
    onChange({
      ...value,
      values: { ...value.values, [id]: curr === 1 ? 0 : 1 },
    });
  };

  const setWeight = (id: string, w: number) => {
    onChange({
      ...value,
      weights: { ...value.weights, [id]: w },
      weightAdjusted: true,
    });
  };

  const handleReset = () => {
    onChange({
      values: defaults.values,
      weights: defaults.weights,
      weightAdjusted: false,
      selectedOptionId: null,
    });
  };

  const handleCheck = () => {
    const res = evaluateNeural(value, task.config);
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
          <Cpu size={14} aria-hidden="true" />
          <span>Weighted Neural Vote Layer Lab ({task.id.toUpperCase()})</span>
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

      {/* Input Feature Nodes & Weights */}
      <div className="stack-sm">
        {task.config.inputs.map((inp) => {
          const x = value.values[inp.id] ?? inp.defaultValue;
          const w = value.weights[inp.id] ?? inp.defaultWeight;
          return (
            <div key={inp.id} className="neural-row">
              <button
                type="button"
                className={`btn ${x === 1 ? 'btn-primary' : 'btn-secondary'}`}
                aria-pressed={x === 1}
                onClick={() => toggleInput(inp.id)}
              >
                {inp.label}: {x === 1 ? 'ON (1)' : 'OFF (0)'}
              </button>

              <label className="neural-weight-control">
                <span>
                  Weight (w): <strong>{w > 0 ? `+${w}` : w}</strong>
                </span>
                <input
                  type="range"
                  min={-3}
                  max={3}
                  step={1}
                  aria-label={`Weight for ${inp.label}`}
                  value={w}
                  onChange={(e) => setWeight(inp.id, Number(e.target.value))}
                />
              </label>

              <span className="pill">
                x · w = <strong>{x * w}</strong>
              </span>
            </div>
          );
        })}
      </div>

      {/* Live Weighted Sum & Activation Layer */}
      <div className="metric-strip">
        <div className="metric-tile">
          <span className="metric-label">Weighted Sum Σ(x · w)</span>
          <strong className="metric-value">{comp.weightedSum}</strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Bias (b)</span>
          <strong className="metric-value">{comp.bias}</strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Total Score vs Threshold ({comp.threshold})</span>
          <strong className="metric-value">
            {comp.scoreWithBias} {comp.activated ? '≥' : '<'} {comp.threshold}
          </strong>
        </div>
        <div className="metric-tile">
          <span className="metric-label">Output Layer Decision</span>
          <strong className="metric-value">
            {comp.activated
              ? task.config.outputPositiveLabel
              : task.config.outputNegativeLabel}
          </strong>
        </div>
      </div>

      <div className="code-rule-box" aria-live="polite">
        <code>
          {comp.weightedTerms.map((t) => `(${t.x}×${t.w})`).join(' + ')} + ({comp.bias}) ={' '}
          <strong>{comp.scoreWithBias}</strong> →{' '}
          {comp.activated ? task.config.outputPositiveLabel : task.config.outputNegativeLabel}
        </code>
      </div>

      {/* Optional Lazy-Loaded 3D Neural Layer Cutaway */}
      <Selective3DToggle
        kind="neural"
        weightedTerms={comp.weightedTerms}
        scoreWithBias={comp.scoreWithBias}
        activated={comp.activated}
      />

      {/* Concept Verification */}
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
                  name={`neural-q-${task.id}`}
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
          <span>Verify Weighted Vote & Answer</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Weights</span>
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
