import { CheckCircle2, Info, Layers, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import {
  evaluateClassifierDemo,
  type ClassifierDemoAnswer,
} from '@/features/engines/classifierDemo/classifierDemoEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { ClassifierDemoTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface ClassifierDemoTaskProps {
  task: ClassifierDemoTaskConfig;
  mode: WorksheetMode;
  savedValue: ClassifierDemoAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: ClassifierDemoAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function ClassifierDemoTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: ClassifierDemoTaskProps) {
  const value = savedValue ?? {};
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [activeCardId, setActiveCardId] = useState<string | null>(
    task.config.qualityCards?.[0]?.id ?? null,
  );

  const inspectCard = (id: string) => {
    setActiveCardId(id);
    const prev = value.inspectedIds ?? [];
    if (!prev.includes(id)) {
      onChange({ ...value, inspectedIds: [...prev, id] });
    }
  };

  const toggleDatasetCard = (id: string) => {
    const prev = value.selectedCardIds ?? [];
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    onChange({ ...value, selectedCardIds: next });
  };

  const handleCheck = () => {
    const res = evaluateClassifierDemo(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const activeQuality = task.config.qualityCards?.find((c) => c.id === activeCardId);
  const chosenDatasetCards = (task.config.datasetOptions ?? []).filter((c) =>
    (value.selectedCardIds ?? []).includes(c.id),
  );
  const angleCount = new Set(chosenDatasetCards.map((c) => c.angle)).size;
  const lightCount = new Set(chosenDatasetCards.map((c) => c.lighting)).size;

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <Layers size={14} aria-hidden="true" />
          <span>
            {task.config.mode === 'quality-sim'
              ? 'Controlled Image-Quality Simulation'
              : 'Training Dataset Builder'}{' '}
            ({task.id.toUpperCase()})
          </span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Checked: Passed' : 'Keep Exploring'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="banner banner-info">
        <Info size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{task.config.simulationBanner}</span>
      </div>

      {task.config.mode === 'quality-sim' && task.config.qualityCards ? (
        <div className="stack-md">
          <div className="meta-row" role="group" aria-label="Sample image quality cards">
            {task.config.qualityCards.map((card) => {
              const inspected = (value.inspectedIds ?? []).includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  className={`btn ${activeCardId === card.id ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => inspectCard(card.id)}
                >
                  {card.label} ({card.condition}) {inspected ? '✓' : ''}
                </button>
              );
            })}
          </div>

          {activeQuality && (
            <div className="flowchart-stage stack-sm">
              <div className="meta-row">
                <span className="pill pill-world">Condition: {activeQuality.condition}</span>
                <span className="pill">True object: {activeQuality.trueClass}</span>
                <span
                  className={`pill ${
                    activeQuality.simulatedPrediction === activeQuality.trueClass
                      ? 'pill-ok'
                      : 'pill-warn'
                  }`}
                >
                  Simulated Guess: {activeQuality.simulatedPrediction} (
                  {activeQuality.simulatedScorePercent}% score)
                </span>
              </div>
              <p style={{ marginBottom: 0 }}>{activeQuality.note}</p>
            </div>
          )}

          {task.config.questionPrompt && task.config.questionOptions && (
            <div className="stack-sm">
              <strong>{task.config.questionPrompt}</strong>
              <div className="choice-grid" role="radiogroup" aria-label={task.config.questionPrompt}>
                {task.config.questionOptions.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    role="radio"
                    aria-checked={value.selectedOptionId === opt.id}
                    className={`choice-card ${
                      value.selectedOptionId === opt.id ? 'choice-card-selected' : ''
                    }`}
                    onClick={() => onChange({ ...value, selectedOptionId: opt.id })}
                  >
                    <span className="choice-dot" aria-hidden="true" />
                    <span>{opt.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="stack-md">
          <div className="meta-row">
            <span className="pill pill-world">
              Selected: {chosenDatasetCards.length} / {task.config.targetCount ?? 15}
            </span>
            <span className="pill">Angles covered: {angleCount} / 3</span>
            <span className="pill">Lighting covered: {lightCount} / 2</span>
          </div>

          <div className="chip-palette">
            {(task.config.datasetOptions ?? []).map((opt) => {
              const selected = (value.selectedCardIds ?? []).includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  className={`choice-card ${selected ? 'choice-card-selected' : ''}`}
                  style={{ width: 'auto', minWidth: 210 }}
                  onClick={() => toggleDatasetCard(opt.id)}
                >
                  <span className="choice-dot" aria-hidden="true" />
                  <span>
                    <strong>{opt.label}</strong>
                    <br />
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                      {opt.angle} view · {opt.lighting} light
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Activity</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onChange({})}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset</span>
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
