import { CheckCircle2, FilePenLine, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import {
  evaluatePromptEthics,
  type PromptEthicsAnswer,
} from '@/features/engines/promptEthics/promptEthicsEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { PromptEthicsTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface PromptEthicsTaskProps {
  task: PromptEthicsTaskConfig;
  mode: WorksheetMode;
  savedValue: PromptEthicsAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: PromptEthicsAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function PromptEthicsTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: PromptEthicsTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const value: PromptEthicsAnswer = savedValue ?? {
    selectedElementIds: [],
    honestyChoices: {},
    attributionNote: '',
  };

  const toggleElement = (id: string) => {
    const exists = value.selectedElementIds.includes(id);
    onChange({
      ...value,
      selectedElementIds: exists
        ? value.selectedElementIds.filter((x) => x !== id)
        : [...value.selectedElementIds, id],
    });
  };

  const setHonesty = (caseId: string, optId: string) => {
    onChange({
      ...value,
      honestyChoices: { ...value.honestyChoices, [caseId]: optId },
    });
  };

  const handleCheck = () => {
    const res = evaluatePromptEthics(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const handleReset = () => {
    onChange({ selectedElementIds: [], honestyChoices: {}, attributionNote: '' });
  };

  const chosenText = task.config.elements
    .filter((e) => value.selectedElementIds.includes(e.id))
    .map((e) => e.label);

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <FilePenLine size={14} aria-hidden="true" />
          <span>Prompt Craft &amp; Academic Honesty Lab ({task.id.toUpperCase()})</span>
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

      <div className="code-rule-box">
        <strong>Original Vague Prompt:</strong>
        <span>&ldquo;{task.config.vaguePrompt}&rdquo;</span>
      </div>

      {/* 1. Upgrade Prompt Ingredients */}
      <section className="stack-sm" aria-label="Prompt upgrade ingredients">
        <h4 style={{ marginBottom: 0 }}>
          1. Select Specific Ingredients (Task + Context + Audience + Verification Rule)
        </h4>
        <div className="specimen-grid">
          {task.config.elements.map((el) => {
            const checked = value.selectedElementIds.includes(el.id);
            return (
              <label
                key={el.id}
                htmlFor={`pe-el-${task.id}-${el.id}`}
                className={`specimen-card ${checked ? 'specimen-card-selected' : ''}`}
              >
                <input
                  id={`pe-el-${task.id}-${el.id}`}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleElement(el.id)}
                />
                <span className="specimen-meta">
                  <strong>{el.category.toUpperCase()}</strong>
                  {el.label}
                </span>
              </label>
            );
          })}
        </div>

        <div className="eco-chain-preview" aria-live="polite">
          <strong>Your Revised Prompt Preview:</strong>{' '}
          {chosenText.length === 0 ? (
            <span style={{ color: 'var(--ink-secondary)' }}>
              Select Task, Context, Audience, and Verification cards above...
            </span>
          ) : (
            <span>{chosenText.join(' ')}</span>
          )}
        </div>
      </section>

      {/* 2. Academic Honesty & Plagiarism Check */}
      <section className="stack-md" aria-label="Academic honesty scenarios">
        <h4 style={{ marginBottom: 0 }}>2. Evaluate Academic Honesty Scenarios</h4>
        {task.config.honestyCases.map((hc, idx) => (
          <fieldset key={hc.id} className="ethics-scenario-card stack-sm" style={{ margin: 0 }}>
            <legend className="form-label" style={{ padding: '0 6px' }}>
              Situation {idx + 1}
            </legend>
            <p style={{ marginBottom: 4, color: 'var(--ink-secondary)' }}>{hc.scenario}</p>
            <div className="stack-sm">
              {hc.options.map((opt) => {
                const selected = value.honestyChoices[hc.id] === opt.id;
                return (
                  <label
                    key={opt.id}
                    className={`choice-option ${selected ? 'choice-option-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`pe-h-${task.id}-${hc.id}`}
                      checked={selected}
                      onChange={() => setHonesty(hc.id, opt.id)}
                    />
                    <span>{opt.text}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </section>

      {/* 3. Attribution Disclosure */}
      <div className="form-field" style={{ marginBottom: 0 }}>
        <label htmlFor={`pe-attr-${task.id}`} className="form-label">
          3. Write an Honest Attribution &amp; Verification Note (min 15 characters; reviewed by
          teacher)
        </label>
        <textarea
          id={`pe-attr-${task.id}`}
          className="text-area"
          rows={2}
          maxLength={280}
          placeholder={task.config.attributionPlaceholder}
          value={value.attributionNote}
          onChange={(e) => onChange({ ...value, attributionNote: e.target.value })}
        />
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Verify Prompt &amp; Attribution</span>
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
