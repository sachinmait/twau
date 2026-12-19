import { CheckCircle2, Play, RotateCcw, Scale, ShieldAlert } from 'lucide-react';
import { useMemo, useState } from 'react';
import { SpecimenThumb } from '@/features/ml/SpecimenThumb';
import { FRUIT_SPECIMENS } from '@/features/ml/localObjectDatasets';
import {
  ALL_FRUIT_TRAIN_IDS,
  evaluateFairnessLab,
  runFairnessLabEvaluation,
  SKEWED_FRUIT_TRAIN_IDS,
} from '@/features/ml/mlLabEvaluator';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { FairnessLabAnswer, FairnessLabTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface FairnessLabTaskProps {
  task: FairnessLabTaskConfig;
  mode: WorksheetMode;
  savedValue: FairnessLabAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: FairnessLabAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function FairnessLabTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: FairnessLabTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const trainSpecimens = useMemo(
    () => FRUIT_SPECIMENS.filter((s) => s.split === 'train'),
    [],
  );
  const specimenById = useMemo(
    () => Object.fromEntries(FRUIT_SPECIMENS.map((s) => [s.id, s])),
    [],
  );

  const value: FairnessLabAnswer = savedValue ?? {
    selectedTrainIds: [...SKEWED_FRUIT_TRAIN_IDS],
    k: task.config.defaultK,
    hasEvaluatedBaseline: false,
    hasEvaluatedCurrent: false,
    hasEvaluatedHoldout: false,
    selectedOptionId: null,
    limitationNote: '',
  };

  const { baselineReport, currentModel, currentBenchmark, currentHoldout } = useMemo(
    () => runFairnessLabEvaluation(value.selectedTrainIds, value.k),
    [value.selectedTrainIds, value.k],
  );

  const toggleTrain = (id: string) => {
    const exists = value.selectedTrainIds.includes(id);
    const nextIds = exists
      ? value.selectedTrainIds.filter((x) => x !== id)
      : [...value.selectedTrainIds, id];
    onChange({
      ...value,
      selectedTrainIds: nextIds,
      hasEvaluatedCurrent: false,
      hasEvaluatedHoldout: false,
    });
  };

  const handleLoadSkewed = () => {
    onChange({
      ...value,
      selectedTrainIds: [...SKEWED_FRUIT_TRAIN_IDS],
      hasEvaluatedCurrent: false,
      hasEvaluatedHoldout: false,
    });
  };

  const handleLoadBalanced = () => {
    onChange({
      ...value,
      selectedTrainIds: [...ALL_FRUIT_TRAIN_IDS],
      hasEvaluatedCurrent: false,
      hasEvaluatedHoldout: false,
    });
  };

  const handleEvaluateBenchmark = () => {
    onChange({
      ...value,
      hasEvaluatedBaseline: true,
      hasEvaluatedCurrent: true,
    });
  };

  const handleEvaluateHoldout = () => {
    onChange({
      ...value,
      hasEvaluatedBaseline: true,
      hasEvaluatedCurrent: true,
      hasEvaluatedHoldout: true,
    });
  };

  const handleReset = () => {
    onChange({
      selectedTrainIds: [...SKEWED_FRUIT_TRAIN_IDS],
      k: task.config.defaultK,
      hasEvaluatedBaseline: false,
      hasEvaluatedCurrent: false,
      hasEvaluatedHoldout: false,
      selectedOptionId: null,
      limitationNote: '',
    });
  };

  const handleCheck = () => {
    const res = evaluateFairnessLab(value, task.config);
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
          <Scale size={14} aria-hidden="true" />
          <span>
            {task.config.mode === 'debias-challenge'
              ? 'Dataset Debiasing & Holdout Lab'
              : 'Data Bias & Subgroup Error Lab'}{' '}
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

      {/* Training Dataset Composer */}
      <section className="stack-sm" aria-label="Fruit training dataset composer">
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <h4 style={{ marginBottom: 0 }}>
            1. Curate Training Dataset ({value.selectedTrainIds.length} / {trainSpecimens.length}{' '}
            examples)
          </h4>
          <div className="meta-row">
            <span className="pill">mango: {currentModel.classCounts['mango'] ?? 0}</span>
            <span className="pill">apple: {currentModel.classCounts['apple'] ?? 0}</span>
            <button type="button" className="btn btn-secondary" onClick={handleLoadSkewed}>
              Use Skewed Baseline (6)
            </button>
            {task.config.mode === 'debias-challenge' && (
              <button type="button" className="btn btn-secondary" onClick={handleLoadBalanced}>
                Select Diverse Balanced Set (11)
              </button>
            )}
          </div>
        </div>

        <div className="specimen-grid">
          {trainSpecimens.map((spec) => {
            const checked = value.selectedTrainIds.includes(spec.id);
            return (
              <label
                key={spec.id}
                className={`specimen-card ${checked ? 'specimen-card-selected' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleTrain(spec.id)}
                />
                <SpecimenThumb specimen={spec} size={48} />
                <div className="specimen-meta">
                  <strong>{spec.title}</strong>
                  <span className="pill" style={{ width: 'fit-content' }}>
                    {spec.label} · {spec.subgroup}
                  </span>
                </div>
              </label>
            );
          })}
        </div>
      </section>

      {/* Run Buttons */}
      <div className="ml-action-bar">
        <button type="button" className="btn btn-primary" onClick={handleEvaluateBenchmark}>
          <Play size={18} aria-hidden="true" />
          <span>Train & Evaluate on Locked Benchmark (8 items)</span>
        </button>

        {task.config.mode === 'debias-challenge' && (
          <button type="button" className="btn btn-secondary" onClick={handleEvaluateHoldout}>
            <ShieldAlert size={18} aria-hidden="true" />
            <span>Run Fresh Unseen Holdout (4 items)</span>
          </button>
        )}
      </div>

      {/* Before vs After Subgroup Evaluation */}
      {value.hasEvaluatedCurrent && (
        <div className="stack-md">
          <div className="metric-strip">
            <div className="metric-tile">
              <span className="metric-label">Skewed Baseline (Benchmark)</span>
              <strong className="metric-value">
                {baselineReport.correct}/{baselineReport.total} ({baselineReport.accuracyPercent}%)
              </strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Your Model (Benchmark)</span>
              <strong className="metric-value">
                {currentBenchmark.correct}/{currentBenchmark.total} (
                {currentBenchmark.accuracyPercent}%)
              </strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Classroom Goal (Not Guarantee)</span>
              <strong className="metric-value">
                &gt;{task.config.goalAccuracyPercent}%{' '}
                {currentBenchmark.accuracyPercent > task.config.goalAccuracyPercent
                  ? '✓ Reached'
                  : '· In Progress'}
              </strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Fresh Unseen Holdout (4)</span>
              <strong className="metric-value">
                {value.hasEvaluatedHoldout
                  ? `${currentHoldout.correct}/${currentHoldout.total} (${currentHoldout.accuracyPercent}%)`
                  : 'Not run yet'}
              </strong>
            </div>
          </div>

          <div
            className="table-scroll"
            role="region"
            aria-label="Before and after subgroup accuracy table"
            tabIndex={0}
          >
            <table className="data-table">
              <caption>
                Before (Skewed) vs. Current Model — Subgroup Accuracy & Error Rate on Locked
                Benchmark
              </caption>
              <thead>
                <tr>
                  <th>Subgroup</th>
                  <th>N</th>
                  <th>Baseline Accuracy (Skewed)</th>
                  <th>Your Accuracy</th>
                  <th>Your Error Rate</th>
                </tr>
              </thead>
              <tbody>
                {currentBenchmark.perGroup.map((grp) => {
                  const baseGrp = baselineReport.perGroup.find((b) => b.group === grp.group);
                  return (
                    <tr
                      key={grp.group}
                      className={grp.errorRatePercent > 0 ? 'audit-row-highlight' : ''}
                    >
                      <td>
                        <strong>{grp.group}</strong>
                      </td>
                      <td>{grp.total}</td>
                      <td>
                        {baseGrp
                          ? `${baseGrp.correct}/${baseGrp.total} (${baseGrp.accuracyPercent}%)`
                          : '—'}
                      </td>
                      <td>
                        {grp.correct}/{grp.total} (<strong>{grp.accuracyPercent}%</strong>)
                      </td>
                      <td>{grp.errorRatePercent}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {value.hasEvaluatedHoldout && (
            <div
              className="table-scroll"
              role="region"
              aria-label="Fresh unseen holdout results table"
              tabIndex={0}
            >
              <table className="data-table">
                <caption>
                  Fresh Unseen Holdout Results (4 brand-new specimens never used during tuning)
                </caption>
                <thead>
                  <tr>
                    <th>Fresh Holdout Item</th>
                    <th>Subgroup</th>
                    <th>Actual</th>
                    <th>Predicted</th>
                    <th>Vote Score</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {currentHoldout.predictions.map((p) => {
                    const spec = specimenById[p.id];
                    return (
                      <tr key={p.id}>
                        <td>
                          <div className="meta-row" style={{ gap: 8 }}>
                            {spec && <SpecimenThumb specimen={spec} size={34} />}
                            <span>{spec ? spec.title : p.id}</span>
                          </div>
                        </td>
                        <td>{p.subgroup}</td>
                        <td>{p.actualLabel}</td>
                        <td>
                          <strong>{p.predictedLabel}</strong>
                        </td>
                        <td>
                          {p.voteCount}/{p.totalVotes} ({p.voteScorePercent}%)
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
          )}
        </div>
      )}

      {/* Limitations Note */}
      <div className="form-field" style={{ marginBottom: 0 }}>
        <label htmlFor={`fair-note-${task.id}`} className="form-label">
          Limitations & Uncertainty Log (Teacher reviewed): Even if your model exceeds{' '}
          {task.config.goalAccuracyPercent}%, what unseen fruit conditions could still trick it?
        </label>
        <textarea
          id={`fair-note-${task.id}`}
          className="text-area"
          rows={2}
          maxLength={280}
          placeholder="Example: A green apple, sliced mango, or very blurry photo was not in our training data..."
          value={value.limitationNote}
          onChange={(e) => onChange({ ...value, limitationNote: e.target.value })}
        />
      </div>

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
                  name={`fairness-q-${task.id}`}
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
          <span>Verify Fairness Audit</span>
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
