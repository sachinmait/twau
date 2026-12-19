import { CheckCircle2, MessageSquareCode, Play, Plus, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateTextClassifier,
  fitToyTextModel,
  predictToyText,
  type TextClassifierAnswer,
} from '@/features/engines/textClassifier/textClassifierEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { TextClassifierTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface TextClassifierTaskProps {
  task: TextClassifierTaskConfig;
  mode: WorksheetMode;
  savedValue: TextClassifierAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: TextClassifierAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function TextClassifierTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: TextClassifierTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [newPhrase, setNewPhrase] = useState('');
  const [newLabel, setNewLabel] = useState('positive');

  const value: TextClassifierAnswer = savedValue ?? {
    customTrain: [],
    customTestText: 'This app is not helpful at all',
    hasRunEvaluation: false,
    testedCustomPhrase: false,
    selectedOptionId: null,
  };

  const allTrain = useMemo(
    () => [...task.config.starterTrain, ...value.customTrain],
    [task.config.starterTrain, value.customTrain],
  );
  const model = useMemo(() => fitToyTextModel(allTrain), [allTrain]);

  const testResults = useMemo(
    () =>
      task.config.disjointTest.map((item) => {
        const pred = predictToyText(model, item.text);
        return { ...item, pred, correct: pred.predictedLabel === item.label };
      }),
    [model, task.config.disjointTest],
  );

  const customPred = useMemo(
    () => predictToyText(model, value.customTestText),
    [model, value.customTestText],
  );

  const handleAddTrain = () => {
    const trimmed = newPhrase.trim().slice(0, 80);
    if (!trimmed || value.customTrain.length >= 6) return;
    onChange({
      ...value,
      customTrain: [
        ...value.customTrain,
        { id: `ct-${Date.now()}`, text: trimmed, label: newLabel },
      ],
    });
    setNewPhrase('');
  };

  const handleRunEval = () => {
    onChange({ ...value, hasRunEvaluation: true });
  };

  const handleReset = () => {
    setNewPhrase('');
    onChange({
      customTrain: [],
      customTestText: 'This app is not helpful at all',
      hasRunEvaluation: false,
      testedCustomPhrase: false,
      selectedOptionId: null,
    });
  };

  const handleCheck = () => {
    const res = evaluateTextClassifier(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const correctCount = testResults.filter((r) => r.correct).length;

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <MessageSquareCode size={14} aria-hidden="true" />
          <span>Browser-Local Toy Text Classifier ({task.id.toUpperCase()})</span>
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

      {/* Add optional training example */}
      <div className="stack-sm">
        <h4 style={{ marginBottom: 0 }}>
          1. Local Training Examples ({allTrain.length} labelled messages)
        </h4>
        <div className="meta-row">
          <label htmlFor={`tc-add-${task.id}`} className="sr-only">
            Add a labelled training message
          </label>
          <input
            id={`tc-add-${task.id}`}
            type="text"
            className="text-input"
            maxLength={80}
            placeholder="Optional: add a classroom feedback example..."
            value={newPhrase}
            onChange={(e) => setNewPhrase(e.target.value)}
          />
          <select
            className="select-input"
            aria-label="Label for new training message"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
          >
            <option value="positive">positive</option>
            <option value="negative">negative</option>
          </select>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={!newPhrase.trim() || value.customTrain.length >= 6}
            onClick={handleAddTrain}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Add Example</span>
          </button>
        </div>
      </div>

      {/* Run Local Train & Test */}
      <div className="ml-action-bar">
        <button type="button" className="btn btn-primary" onClick={handleRunEval}>
          <Play size={18} aria-hidden="true" />
          <span>Train &amp; Test Local Sentiment Model</span>
        </button>
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
          100% browser-local word-count Naive Bayes (no cloud LLM).
        </span>
      </div>

      {value.hasRunEvaluation && (
        <div className="stack-md">
          <div className="metric-strip">
            <div className="metric-tile">
              <span className="metric-label">Training Messages</span>
              <strong className="metric-value">{allTrain.length}</strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Disjoint Test Accuracy</span>
              <strong className="metric-value">
                {correctCount}/{testResults.length} (
                {Math.round((correctCount / Math.max(1, testResults.length)) * 100)}%)
              </strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Vocabulary Size</span>
              <strong className="metric-value">{model.vocabSize} words</strong>
            </div>
          </div>

          <div
            className="table-scroll"
            role="region"
            aria-label="Disjoint text classifier predictions"
            tabIndex={0}
          >
            <table className="data-table">
              <caption>Disjoint Test Sentences &amp; Tricky Counterexamples</caption>
              <thead>
                <tr>
                  <th>Test Message</th>
                  <th>Actual</th>
                  <th>Predicted</th>
                  <th>Model Score</th>
                  <th>Words Matched</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {testResults.map((r) => (
                  <tr key={r.id} className={r.correct ? '' : 'audit-row-highlight'}>
                    <td>
                      {r.text}
                      {r.note && (
                        <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                          {r.note}
                        </div>
                      )}
                    </td>
                    <td>{r.label}</td>
                    <td>
                      <strong>{r.pred.predictedLabel}</strong>
                    </td>
                    <td>{r.pred.scorePercent}%</td>
                    <td>
                      <code>{r.pred.matchedWords.join(', ') || '—'}</code>
                    </td>
                    <td>
                      <span className={`pill ${r.correct ? 'pill-ok' : 'pill-warn'}`}>
                        {r.correct ? 'Match' : 'Miss'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Try your own counterexample */}
          <div className="sim-control-card stack-sm">
            <label htmlFor={`tc-custom-${task.id}`} className="form-label">
              {task.config.counterexamplePrompt}
            </label>
            <input
              id={`tc-custom-${task.id}`}
              type="text"
              className="text-input"
              maxLength={100}
              value={value.customTestText}
              onChange={(e) =>
                onChange({
                  ...value,
                  customTestText: e.target.value,
                  testedCustomPhrase: true,
                })
              }
            />
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
              Live prediction: <strong>{customPred.predictedLabel}</strong> ({customPred.scorePercent}
              % score) · Matched words: <code>{customPred.matchedWords.join(', ') || 'none'}</code>
            </p>
          </div>
        </div>
      )}

      {/* Concept Check */}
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
                  name={`tc-q-${task.id}`}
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
          <span>Verify Text Classifier Findings</span>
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
