import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bug,
  CheckCircle2,
  Droplets,
  Flower2,
  GlassWater,
  Leaf,
  Plus,
  Printer,
  Sparkles,
  Sprout,
  Sun,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import type { ArtifactAnswer, TaskCheckRecord } from '@/features/progress/storage';
import type { ArtifactTaskConfig, FlowchartTemplateOption } from '@/features/worksheets/types';

interface FlowchartArtifactTaskProps {
  task: ArtifactTaskConfig;
  value: ArtifactAnswer;
  checkRecord?: TaskCheckRecord;
  onChange: (next: ArtifactAnswer) => void;
  onSubmit: (record: TaskCheckRecord) => void;
}

function StepIcon({ icon }: { icon: FlowchartTemplateOption['icon'] }) {
  switch (icon) {
    case 'water':
      return <Droplets size={20} aria-hidden="true" />;
    case 'sun':
      return <Sun size={20} aria-hidden="true" />;
    case 'sprout':
    case 'seed':
    case 'soil':
      return <Sprout size={20} aria-hidden="true" />;
    case 'flower':
      return <Flower2 size={20} aria-hidden="true" />;
    case 'egg':
    case 'larva':
    case 'pupa':
    case 'butterfly':
      return <Bug size={20} aria-hidden="true" />;
    case 'glass':
    case 'lemon':
    case 'stir':
    case 'serve':
      return <GlassWater size={20} aria-hidden="true" />;
    case 'check':
      return <CheckCircle2 size={20} aria-hidden="true" />;
    default:
      return <Leaf size={20} aria-hidden="true" />;
  }
}

export function FlowchartArtifactTask({
  task,
  value,
  checkRecord,
  onChange,
  onSubmit,
}: FlowchartArtifactTaskProps) {
  const [customText, setCustomText] = useState('');

  const addSuggested = (opt: FlowchartTemplateOption) => {
    if (value.steps.length >= task.maxSteps) return;
    if (value.steps.some((s) => s.id === opt.id)) return;
    onChange({
      ...value,
      steps: [...value.steps, opt],
    });
  };

  const addCustomStep = () => {
    const trimmed = customText.trim().slice(0, 80);
    if (!trimmed || value.steps.length >= task.maxSteps) return;
    onChange({
      ...value,
      steps: [
        ...value.steps,
        { id: `custom-${Date.now()}`, label: trimmed, icon: 'step' },
      ],
    });
    setCustomText('');
  };

  const moveStep = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= value.steps.length) return;
    const next = [...value.steps];
    const a = next[index]!;
    const b = next[target]!;
    next[index] = b;
    next[target] = a;
    onChange({ ...value, steps: next });
  };

  const removeStep = (index: number) => {
    onChange({
      ...value,
      steps: value.steps.filter((_, i) => i !== index),
    });
  };

  const meetsCount =
    value.steps.length >= task.minSteps && value.steps.length <= task.maxSteps;

  const handleSaveArtifact = () => {
    if (!meetsCount) {
      const rangeText =
        task.minSteps === task.maxSteps
          ? `exactly ${task.minSteps} steps`
          : `between ${task.minSteps} and ${task.maxSteps} steps`;
      onSubmit({
        passed: false,
        assisted: false,
        feedback: `Your flowchart currently has ${value.steps.length} step(s). Add ${rangeText} before saving your artifact.`,
        status: 'needs-revision',
      });
      return;
    }
    onSubmit({
      passed: true,
      assisted: false,
      feedback:
        'Illustrated flowchart saved to your local portfolio! You can edit it anytime, print it on A4 paper, and share it for teacher review.',
      status: 'review-pending',
    });
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <div className="meta-row">
          <span className="pill pill-world">
            <Sparkles size={14} aria-hidden="true" />
            <span>Interactive Flowchart Composer ({task.id.toUpperCase()})</span>
          </span>
          <span className={`pill ${meetsCount ? 'pill-ok' : 'pill-warn'}`}>
            {value.steps.length} / {task.maxSteps} steps (min {task.minSteps})
          </span>
        </div>
        {checkRecord && (
          <span
            className={`pill ${
              checkRecord.status === 'review-pending' ? 'pill-ok' : 'pill-warn'
            }`}
          >
            {checkRecord.status === 'review-pending'
              ? 'Artifact Saved · Review Pending'
              : 'Needs More Steps'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="form-field" style={{ marginBottom: 0 }}>
        <label htmlFor={`artifact-title-${task.id}`} className="form-label">
          Flowchart title
        </label>
        <input
          id={`artifact-title-${task.id}`}
          type="text"
          className="text-input"
          maxLength={60}
          value={value.title}
          placeholder="My Nature Flowchart"
          onChange={(e) => onChange({ ...value, title: e.target.value })}
        />
      </div>

      {/* Tap-to-add illustrated stage cards */}
      <div className="stack-sm no-print">
        <span className="form-label">Tap illustrated stage cards to add them to your flowchart</span>
        <div className="chip-palette">
          {task.suggestedSteps.map((opt) => {
            const added = value.steps.some((s) => s.id === opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                className="btn btn-secondary"
                disabled={added || value.steps.length >= task.maxSteps}
                onClick={() => addSuggested(opt)}
              >
                <StepIcon icon={opt.icon} />
                <span>{added ? `Added: ${opt.label}` : opt.label}</span>
              </button>
            );
          })}
        </div>

        {/* Optional custom step */}
        <div className="meta-row" style={{ marginTop: 8 }}>
          <label htmlFor={`custom-step-${task.id}`} className="sr-only">
            Add your own custom flowchart step
          </label>
          <input
            id={`custom-step-${task.id}`}
            type="text"
            className="text-input"
            maxLength={80}
            placeholder="Or write your own step..."
            value={customText}
            disabled={value.steps.length >= task.maxSteps}
            onChange={(e) => setCustomText(e.target.value)}
          />
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!customText.trim() || value.steps.length >= task.maxSteps}
            onClick={addCustomStep}
          >
            <Plus size={18} aria-hidden="true" />
            <span>Add Custom Step</span>
          </button>
        </div>
      </div>

      {/* Live Illustrated Flowchart Preview & Order Controls */}
      <div className="flowchart-stage stack-sm">
        <h4 style={{ marginBottom: 4 }}>
          {value.title.trim() || 'My Illustrated Flowchart'}
        </h4>

        {value.steps.length === 0 ? (
          <p style={{ color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Tap cards above to build your illustrated step-by-step flowchart here.
          </p>
        ) : (
          <ol className="flowchart-nodes" aria-label="Illustrated flowchart steps">
            {value.steps.map((step, idx) => (
              <li key={step.id} className="flowchart-node-wrap">
                <div className="flowchart-node">
                  <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                    <span className="step-badge">{idx + 1}</span>
                    <StepIcon icon={step.icon} />
                  </div>
                  <p style={{ margin: '8px 0 0', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                    {step.label}
                  </p>
                  <div className="meta-row no-print" style={{ marginTop: 10 }}>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Move flowchart step ${idx + 1} earlier`}
                      disabled={idx === 0}
                      onClick={() => moveStep(idx, -1)}
                    >
                      <ArrowUp size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Move flowchart step ${idx + 1} later`}
                      disabled={idx === value.steps.length - 1}
                      onClick={() => moveStep(idx, 1)}
                    >
                      <ArrowDown size={16} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Remove flowchart step ${idx + 1}`}
                      onClick={() => removeStep(idx)}
                    >
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                {idx < value.steps.length - 1 && (
                  <ArrowRight
                    size={22}
                    aria-hidden="true"
                    className="flowchart-arrow"
                  />
                )}
              </li>
            ))}
          </ol>
        )}
      </div>

      <div className="meta-row no-print">
        <button type="button" className="btn btn-primary" onClick={handleSaveArtifact}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Save Flowchart Artifact</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />
          <span>Print Flowchart (A4)</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${
            checkRecord.status === 'review-pending' ? 'banner-ok' : 'banner-warn'
          }`}
          role="status"
          aria-live="polite"
        >
          <span>{checkRecord.feedback}</span>
        </div>
      )}
    </div>
  );
}
