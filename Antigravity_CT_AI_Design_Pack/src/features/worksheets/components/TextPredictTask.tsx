import { CheckCircle2, Dices, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildBigramTable,
  evaluateTextPredict,
  sampleNextWord,
  type TextPredictAnswer,
} from '@/features/engines/textPredict/textPredictEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { TextPredictTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface TextPredictTaskProps {
  task: TextPredictTaskConfig;
  mode: WorksheetMode;
  savedValue: TextPredictAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: TextPredictAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function TextPredictTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: TextPredictTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const table = useMemo(
    () => buildBigramTable(task.config.corpusSentences),
    [task.config.corpusSentences],
  );
  const contexts = useMemo(() => Object.keys(table.transitions).sort(), [table]);

  const value: TextPredictAnswer = savedValue ?? {
    selectedContext: task.config.focusWord.toLowerCase(),
    sampleSeed: 101,
    sampledHistory: [],
    selectedOptionId: null,
  };

  const candidates = table.transitions[value.selectedContext] ?? [];

  const handleSample = () => {
    const nextSeed = value.sampleSeed + 17;
    const picked = sampleNextWord(candidates, nextSeed);
    if (!picked) return;
    onChange({
      ...value,
      sampleSeed: nextSeed,
      sampledHistory: [
        ...value.sampledHistory.slice(-7),
        `"${value.selectedContext}" → "${picked.word}" (${picked.probabilityPercent}%)`,
      ],
    });
  };

  const handleReset = () => {
    onChange({
      selectedContext: task.config.focusWord.toLowerCase(),
      sampleSeed: 101,
      sampledHistory: [],
      selectedOptionId: null,
    });
  };

  const handleCheck = () => {
    const res = evaluateTextPredict(value, task.config);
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
          <Dices size={14} aria-hidden="true" />
          <span>Simplified Next-Word Frequency Lab ({task.id.toUpperCase()})</span>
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

      {/* Mini Training Corpus */}
      <div className="code-rule-box">
        <strong>Classroom Mini-Corpus ({task.config.corpusSentences.length} sentences):</strong>
        <ul style={{ margin: '4px 0 0 18px', padding: 0 }}>
          {task.config.corpusSentences.map((s, idx) => (
            <li key={idx}>{s}</li>
          ))}
        </ul>
      </div>

      {/* Context Word Picker + Seeded Sampler */}
      <div className="ml-action-bar">
        <label className="eco-select-label">
          <span>Context word:</span>
          <select
            className="select-input"
            aria-label="Choose context word to inspect next-word frequency"
            value={value.selectedContext}
            onChange={(e) => onChange({ ...value, selectedContext: e.target.value })}
          >
            {contexts.map((ctx) => (
              <option key={ctx} value={ctx}>
                &quot;{ctx}&quot;
              </option>
            ))}
          </select>
        </label>

        <button type="button" className="btn btn-primary" onClick={handleSample}>
          <Dices size={18} aria-hidden="true" />
          <span>Sample Next Word (Seeded)</span>
        </button>

        <span className="pill">Samples run: {value.sampledHistory.length}</span>
      </div>

      {/* Exact Transition Frequency Table */}
      <div
        className="table-scroll"
        role="region"
        aria-label="Next word frequency table"
        tabIndex={0}
      >
        <table className="data-table">
          <caption>
            Corpus-Derived Next-Word Probabilities after &quot;{value.selectedContext}&quot;
          </caption>
          <thead>
            <tr>
              <th>Candidate Next Word</th>
              <th>Observed Count</th>
              <th>Exact Share (%)</th>
              <th>Visual Frequency Bar</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.word}>
                <td>
                  <strong>{c.word}</strong>
                </td>
                <td>{c.count}</td>
                <td>{c.probabilityPercent}%</td>
                <td>
                  <div className="prob-bar-track" aria-hidden="true">
                    <div
                      className="prob-bar-fill"
                      style={{ width: `${c.probabilityPercent}%` }}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {value.sampledHistory.length > 0 && (
        <div className="eco-chain-preview" aria-live="polite">
          <strong>Recent Seeded Samples:</strong>{' '}
          <span>{value.sampledHistory.join(' · ')}</span>
        </div>
      )}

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
                  name={`tp-q-${task.id}`}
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
          <span>Verify Frequency Model &amp; Answer</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Sampler</span>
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
