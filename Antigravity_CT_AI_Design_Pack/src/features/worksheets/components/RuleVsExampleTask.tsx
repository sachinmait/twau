import { CheckCircle2, RotateCcw, Scale, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateRuleVsExample,
  predictByExamples,
  runRigidRule,
  type RuleVsExampleAnswer,
} from '@/features/engines/ruleVsExample/ruleVsExampleEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { RuleVsExampleTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface RuleVsExampleTaskProps {
  task: RuleVsExampleTaskConfig;
  mode: WorksheetMode;
  savedValue: RuleVsExampleAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: RuleVsExampleAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function RuleVsExampleTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: RuleVsExampleTaskProps) {
  const value = savedValue ?? {};
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const selectedRule = task.config.rules?.find((r) => r.id === value.selectedRuleId);
  const rulePreview = useMemo(() => {
    if (task.config.mode !== 'rule-test' || !selectedRule) return [];
    return runRigidRule(selectedRule.featureKey, task.config.testAnimals, task.config.targetLabel);
  }, [task.config, selectedRule]);

  const selectedTrain = useMemo(
    () => task.config.animals.filter((a) => (value.selectedTrainIds ?? []).includes(a.id)),
    [task.config.animals, value.selectedTrainIds],
  );

  const examplePreview = useMemo(() => {
    if (task.config.mode !== 'example-learner' || selectedTrain.length === 0) return [];
    return task.config.testAnimals.map((item) => {
      const pred = predictByExamples(selectedTrain, item);
      return { item, ...pred, correct: pred.predicted === item.trueLabel };
    });
  }, [task.config, selectedTrain]);

  const toggleTrainCard = (id: string) => {
    const prev = value.selectedTrainIds ?? [];
    const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
    onChange({ ...value, selectedTrainIds: next });
  };

  const handleCheck = () => {
    const res = evaluateRuleVsExample(value, task.config);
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
            {task.config.mode === 'rule-test' ? 'Rigid Rule Tester' : 'Example Learner Lab'} (
            {task.id.toUpperCase()})
          </span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Checked: Passed' : 'Keep Testing'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      {task.config.mode === 'rule-test' && task.config.rules ? (
        <div className="stack-md">
          <div className="choice-grid" role="radiogroup" aria-label="Choose a rigid robot rule">
            {task.config.rules.map((rule) => (
              <button
                key={rule.id}
                type="button"
                role="radio"
                aria-checked={value.selectedRuleId === rule.id}
                className={`choice-card ${
                  value.selectedRuleId === rule.id ? 'choice-card-selected' : ''
                }`}
                onClick={() => onChange({ ...value, selectedRuleId: rule.id })}
              >
                <span className="choice-dot" aria-hidden="true" />
                <span>{rule.label}</span>
              </button>
            ))}
          </div>

          {rulePreview.length > 0 && (
            <div className="trace-table-wrap">
              <table className="data-table">
                <caption>How your rigid rule classifies every test animal</caption>
                <thead>
                  <tr>
                    <th scope="col">Animal</th>
                    <th scope="col">Rule Prediction</th>
                    <th scope="col">True Label</th>
                    <th scope="col">Match?</th>
                  </tr>
                </thead>
                <tbody>
                  {rulePreview.map((r) => (
                    <tr key={r.animal.id}>
                      <td>{r.animal.name}</td>
                      <td>{r.predicted}</td>
                      <td>{r.animal.trueLabel}</td>
                      <td>
                        <span className={`pill ${r.correct ? 'pill-ok' : 'pill-warn'}`}>
                          {r.correct ? 'Right' : 'Counterexample!'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="stack-md">
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Select diverse training cards below ({selectedTrain.length} selected) so our deterministic
            attribute learner can predict unseen animals!
          </p>
          <div className="chip-palette">
            {task.config.animals.map((a) => {
              const selected = (value.selectedTrainIds ?? []).includes(a.id);
              return (
                <button
                  key={a.id}
                  type="button"
                  aria-pressed={selected}
                  className={`choice-card ${selected ? 'choice-card-selected' : ''}`}
                  style={{ width: 'auto', minWidth: 190 }}
                  onClick={() => toggleTrainCard(a.id)}
                >
                  <span className="choice-dot" aria-hidden="true" />
                  <span>
                    <strong>{a.name}</strong> ({a.trueLabel})
                  </span>
                </button>
              );
            })}
          </div>

          {examplePreview.length > 0 && (
            <div className="trace-table-wrap">
              <table className="data-table">
                <caption>Live Example Learner Predictions on Unseen Animals</caption>
                <thead>
                  <tr>
                    <th scope="col">Unseen Animal</th>
                    <th scope="col">Nearest Training Match</th>
                    <th scope="col">Predicted</th>
                    <th scope="col">Actual</th>
                  </tr>
                </thead>
                <tbody>
                  {examplePreview.map((r) => (
                    <tr key={r.item.id}>
                      <td>{r.item.name}</td>
                      <td>
                        {r.nearestName} ({r.matchScore}% feature match)
                      </td>
                      <td>
                        <span className={`pill ${r.correct ? 'pill-ok' : 'pill-warn'}`}>
                          {r.predicted}
                        </span>
                      </td>
                      <td>{r.item.trueLabel}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Experiment</span>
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
