import { BrainCircuit, CheckCircle2, FlaskConical, Play, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SpecimenThumb } from '@/features/ml/SpecimenThumb';
import {
  evaluateClassifierLab,
  getClassifierDataset,
  runClassifierLabModel,
} from '@/features/ml/mlLabEvaluator';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type {
  ClassifierLabAnswer,
  ClassifierLabTaskConfig,
} from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface ClassifierLabTaskProps {
  task: ClassifierLabTaskConfig;
  mode: WorksheetMode;
  savedValue: ClassifierLabAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: ClassifierLabAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function ClassifierLabTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: ClassifierLabTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const ds = useMemo(
    () => getClassifierDataset(task.config.datasetKind),
    [task.config.datasetKind],
  );

  const value: ClassifierLabAnswer = savedValue ?? {
    selectedTrainIds: [...task.config.defaultTrainIds],
    k: task.config.defaultK,
    hasTrained: false,
    hasTested: false,
    selectedOptionId: null,
    failureNote: '',
  };

  const { model, report } = useMemo(
    () => runClassifierLabModel(task.config.datasetKind, value.selectedTrainIds, value.k),
    [task.config.datasetKind, value.selectedTrainIds, value.k],
  );

  const toggleTrainId = (id: string) => {
    const exists = value.selectedTrainIds.includes(id);
    const nextIds = exists
      ? value.selectedTrainIds.filter((x) => x !== id)
      : [...value.selectedTrainIds, id];
    onChange({
      ...value,
      selectedTrainIds: nextIds,
      hasTrained: false,
      hasTested: false,
    });
  };

  const selectAllTrain = () => {
    onChange({
      ...value,
      selectedTrainIds: ds.trainPool.map((r) => r.id),
      hasTrained: false,
      hasTested: false,
    });
  };

  const handleTrain = () => {
    onChange({ ...value, hasTrained: true });
  };

  const handleTest = () => {
    onChange({ ...value, hasTrained: true, hasTested: true });
  };

  const handleReset = () => {
    onChange({
      selectedTrainIds: [...task.config.defaultTrainIds],
      k: task.config.defaultK,
      hasTrained: false,
      hasTested: false,
      selectedOptionId: null,
      failureNote: '',
    });
  };

  const handleCheck = () => {
    const res = evaluateClassifierLab(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const classes = report.classes;

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <BrainCircuit size={14} aria-hidden="true" />
          <span>
            {ds.isControlledFixture
              ? 'Local kNN Fixture Lab (sample-classifier.json)'
              : 'Real Browser-Local Pixel Classifier (kNN)'}{' '}
            ({task.id.toUpperCase()})
          </span>
        </span>
        <div className="meta-row">
          <span className={`pill ${report.disjointValid ? 'pill-ok' : 'pill-warn'}`}>
            {report.disjointValid
              ? 'Disjoint Train/Test Verified (0 overlap)'
              : 'Split Overlap Detected!'}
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
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="banner banner-info" role="note">
        <span>{task.config.disclaimer}</span>
      </div>

      {/* Step 1: Training Pool Selection */}
      <section className="stack-sm" aria-label="Training dataset selection">
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <h4 style={{ marginBottom: 0 }}>
            1. Select Training Examples ({value.selectedTrainIds.length} / {ds.trainPool.length}{' '}
            selected)
          </h4>
          <div className="meta-row">
            {Object.entries(model.classCounts).map(([cls, count]) => (
              <span key={cls} className="pill">
                {cls}: {count}
              </span>
            ))}
            {!ds.isControlledFixture && (
              <button type="button" className="btn btn-secondary" onClick={selectAllTrain}>
                Select All {ds.trainPool.length}
              </button>
            )}
          </div>
        </div>

        <div className="specimen-grid">
          {ds.trainPool.map((item) => {
            const checked = value.selectedTrainIds.includes(item.id);
            const spec = ds.specimensById[item.id];
            return (
              <label
                key={item.id}
                className={`specimen-card ${checked ? 'specimen-card-selected' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTrainId(item.id)}
                />
                {spec && <SpecimenThumb specimen={spec} size={48} />}
                <div className="specimen-meta">
                  <strong>{spec ? spec.title : `${item.id.toUpperCase()} (${item.label})`}</strong>
                  <span className="pill" style={{ width: 'fit-content' }}>
                    Label: {item.label}
                    {spec ? ` · ${spec.condition}` : ''}
                  </span>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                    {ds.featureLabels.map((f, idx) => `${f.slice(0, 4)}:${item.x[idx]}`).join(' · ')}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Step 2: Model Hyperparameter k + Local Fit & Test Actions */}
      <div className="ml-action-bar">
        <label className="eco-select-label">
          <span>Neighbors (k):</span>
          <select
            className="select-input"
            aria-label="Number of nearest neighbors k"
            value={value.k}
            onChange={(e) =>
              onChange({
                ...value,
                k: Number(e.target.value),
                hasTrained: false,
                hasTested: false,
              })
            }
          >
            <option value={1}>k = 1</option>
            <option value={3}>k = 3 (Default)</option>
            <option value={5}>k = 5</option>
          </select>
        </label>

        <button type="button" className="btn btn-secondary" onClick={handleTrain}>
          <FlaskConical size={18} aria-hidden="true" />
          <span>{value.hasTrained ? 'Model Trained Locally ✓' : 'Train Local kNN Model'}</span>
        </button>

        <button type="button" className="btn btn-primary" onClick={handleTest}>
          <Play size={18} aria-hidden="true" />
          <span>Run Independent Holdout Test ({ds.testSet.length} items)</span>
        </button>
      </div>

      {/* Step 3: Live Computed Evaluation Results */}
      {value.hasTrained && (
        <div className="metric-strip">
          <div className="metric-tile">
            <span className="metric-label">Training Examples</span>
            <strong className="metric-value">{model.train.length} items</strong>
          </div>
          <div className="metric-tile">
            <span className="metric-label">Effective k</span>
            <strong className="metric-value">k = {model.k}</strong>
          </div>
          <div className="metric-tile">
            <span className="metric-label">Holdout Accuracy</span>
            <strong className="metric-value">
              {value.hasTested
                ? `${report.correct}/${report.total} (${report.accuracyPercent}%)`
                : 'Click Run Holdout Test'}
            </strong>
          </div>
          <div className="metric-tile">
            <span className="metric-label">Model Scope</span>
            <strong className="metric-value">100% Browser Local</strong>
          </div>
        </div>
      )}

      {value.hasTested && (
        <div className="stack-md">
          {/* Per-Condition Accuracy (for Stress Testing) */}
          {report.perGroup.length > 1 && (
            <div
              className="table-scroll"
              role="region"
              aria-label="Accuracy breakdown by condition table"
              tabIndex={0}
            >
              <table className="data-table">
                <caption>Accuracy Breakdown by Condition / Group</caption>
                <thead>
                  <tr>
                    <th>Condition / Group</th>
                    <th>Test Count (N)</th>
                    <th>Correct</th>
                    <th>Accuracy</th>
                    <th>Error Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {report.perGroup.map((g) => (
                    <tr key={g.group}>
                      <td>
                        <strong>{g.group}</strong>
                      </td>
                      <td>{g.total}</td>
                      <td>{g.correct}</td>
                      <td>{g.accuracyPercent}%</td>
                      <td>{g.errorRatePercent}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Confusion Matrix */}
          <div
            className="table-scroll"
            role="region"
            aria-label="Confusion matrix table"
            tabIndex={0}
          >
            <table className="data-table">
              <caption>Confusion Matrix (Rows = Actual Label, Columns = Predicted Label)</caption>
              <thead>
                <tr>
                  <th>Actual \ Predicted</th>
                  {classes.map((cls) => (
                    <th key={cls}>Predicted: {cls}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {classes.map((actual) => (
                  <tr key={actual}>
                    <td>
                      <strong>Actual: {actual}</strong>
                    </td>
                    {classes.map((pred) => (
                      <td
                        key={pred}
                        className={actual === pred ? 'cm-diag' : 'cm-offdiag'}
                      >
                        {report.confusionMatrix[actual]?.[pred] ?? 0}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Individual Holdout Predictions */}
          <div
            className="table-scroll"
            role="region"
            aria-label="Independent holdout predictions table"
            tabIndex={0}
          >
            <table className="data-table">
              <caption>
                Independent Holdout Predictions (Vote Score = neighbour agreement, NOT calibrated
                probability)
              </caption>
              <thead>
                <tr>
                  <th>Test Item</th>
                  <th>Condition</th>
                  <th>Actual</th>
                  <th>Predicted</th>
                  <th>Vote Score (not probability)</th>
                  <th>Nearest Train IDs</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {report.predictions.map((p) => {
                  const spec = ds.specimensById[p.id];
                  return (
                    <tr key={p.id} className={p.correct ? '' : 'audit-row-highlight'}>
                      <td>
                        <div className="meta-row" style={{ gap: 8 }}>
                          {spec && <SpecimenThumb specimen={spec} size={36} />}
                          <span>{spec ? spec.title : p.id.toUpperCase()}</span>
                        </div>
                      </td>
                      <td>{p.condition ?? 'test'}</td>
                      <td>{p.actualLabel}</td>
                      <td>
                        <strong>{p.predictedLabel}</strong>
                      </td>
                      <td>
                        {p.voteCount}/{p.totalVotes} ({p.voteScorePercent}%)
                      </td>
                      <td>
                        <code>{p.nearestIds.join(', ') || '—'}</code>
                      </td>
                      <td>
                        <span className={`pill ${p.correct ? 'pill-ok' : 'pill-warn'}`}>
                          {p.correct ? 'Match' : 'Miss'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Optional Failure Analysis Note */}
      {task.config.mode === 'stress-test' && (
        <div className="form-field" style={{ marginBottom: 0 }}>
          <label htmlFor={`ml-note-${task.id}`} className="form-label">
            Failure Analysis Note: Which condition caused mistakes or lower vote agreement, and what
            training data change helped?
          </label>
          <textarea
            id={`ml-note-${task.id}`}
            className="text-area"
            rows={2}
            maxLength={280}
            placeholder="Example: Dim shade lowered luminance until we added dim-shade training specimens..."
            value={value.failureNote}
            onChange={(e) => onChange({ ...value, failureNote: e.target.value })}
          />
        </div>
      )}

      {/* Concept Check Question */}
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
                  name={`classifier-q-${task.id}`}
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
          <span>Verify Local Model & Findings</span>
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
