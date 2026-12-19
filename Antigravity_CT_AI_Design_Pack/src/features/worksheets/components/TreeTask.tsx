import { CheckCircle2, GitBranch, RefreshCw, RotateCcw, XCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateDecisionTree,
  runDecisionTree,
  type TreeBuilderAnswer,
} from '@/features/engines/tree/treeEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { TreeTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface TreeTaskProps {
  task: TreeTaskConfig;
  mode: WorksheetMode;
  savedValue: TreeBuilderAnswer | null;
  checkRecord?: TaskCheckRecord;
  replayActive: boolean;
  onToggleReplay: (active: boolean) => void;
  onChange: (next: TreeBuilderAnswer) => void;
  onCheck: (record: TaskCheckRecord, isReplay: boolean) => void;
}

const EMPTY_TREE: TreeBuilderAnswer = {
  rootQuestionId: null,
  yesLeafId: null,
  noQuestionId: null,
  noYesLeafId: null,
  noNoLeafId: null,
};

export function TreeTask({
  task,
  mode,
  savedValue,
  checkRecord,
  replayActive,
  onToggleReplay,
  onChange,
  onCheck,
}: TreeTaskProps) {
  const activeCfg = replayActive && task.replayVariant ? task.replayVariant.config : task.config;
  const activePrompt = replayActive && task.replayVariant ? task.replayVariant.prompt : task.prompt;
  const activeHint = replayActive && task.replayVariant ? task.replayVariant.hint : task.hint;
  const value = savedValue ?? EMPTY_TREE;

  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted) && !replayActive);
  const runPreview = useMemo(() => runDecisionTree(value, activeCfg), [value, activeCfg]);

  const handleCheck = () => {
    const res = evaluateDecisionTree(value, activeCfg);
    onCheck(
      {
        passed: res.passed,
        assisted,
        feedback: res.feedback.text,
        status: res.passed ? 'checked' : 'needs-revision',
      },
      replayActive,
    );
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <GitBranch size={14} aria-hidden="true" />
          <span>Yes/No Decision Tree Builder ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'All Test Cards Passed' : 'Needs Adjustment'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {activePrompt}
      </h3>

      <div className="flowchart-stage stack-md">
        <div className="form-field" style={{ marginBottom: 0 }}>
          <label htmlFor={`tree-root-${task.id}`} className="form-label">
            1. Root Yes/No Question
          </label>
          <select
            id={`tree-root-${task.id}`}
            className="select-input"
            value={value.rootQuestionId ?? ''}
            onChange={(e) => onChange({ ...value, rootQuestionId: e.target.value || null })}
          >
            <option value="">Select starting question...</option>
            {activeCfg.questions.map((q) => (
              <option key={q.id} value={q.id}>
                {q.label}
              </option>
            ))}
          </select>
        </div>

        <div className="units-grid">
          <div className="card stack-sm">
            <strong>If YES → Assign Category</strong>
            <label htmlFor={`tree-yes-${task.id}`} className="sr-only">
              Yes branch category
            </label>
            <select
              id={`tree-yes-${task.id}`}
              className="select-input"
              value={value.yesLeafId ?? ''}
              onChange={(e) => onChange({ ...value, yesLeafId: e.target.value || null })}
            >
              <option value="">Choose category...</option>
              {activeCfg.leaves.map((leaf) => (
                <option key={leaf.id} value={leaf.id}>
                  {leaf.label}
                </option>
              ))}
            </select>
          </div>

          <div className="card stack-sm">
            <strong>If NO → {activeCfg.allowSubQuestions ? 'Ask Second Question' : 'Assign Category'}</strong>
            {activeCfg.allowSubQuestions ? (
              <>
                <label htmlFor={`tree-noq-${task.id}`} className="form-label">
                  Second Yes/No Question
                </label>
                <select
                  id={`tree-noq-${task.id}`}
                  className="select-input"
                  value={value.noQuestionId ?? ''}
                  onChange={(e) => onChange({ ...value, noQuestionId: e.target.value || null })}
                >
                  <option value="">Select second question...</option>
                  {activeCfg.questions.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.label}
                    </option>
                  ))}
                </select>
                <label htmlFor={`tree-noyes-${task.id}`} className="form-label">
                  If 2nd question is YES →
                </label>
                <select
                  id={`tree-noyes-${task.id}`}
                  className="select-input"
                  value={value.noYesLeafId ?? ''}
                  onChange={(e) => onChange({ ...value, noYesLeafId: e.target.value || null })}
                >
                  <option value="">Choose category...</option>
                  {activeCfg.leaves.map((leaf) => (
                    <option key={leaf.id} value={leaf.id}>
                      {leaf.label}
                    </option>
                  ))}
                </select>
                <label htmlFor={`tree-nono-${task.id}`} className="form-label">
                  If 2nd question is NO →
                </label>
                <select
                  id={`tree-nono-${task.id}`}
                  className="select-input"
                  value={value.noNoLeafId ?? ''}
                  onChange={(e) => onChange({ ...value, noNoLeafId: e.target.value || null })}
                >
                  <option value="">Choose category...</option>
                  {activeCfg.leaves.map((leaf) => (
                    <option key={leaf.id} value={leaf.id}>
                      {leaf.label}
                    </option>
                  ))}
                </select>
              </>
            ) : (
              <>
                <label htmlFor={`tree-noleaf-${task.id}`} className="sr-only">
                  No branch category
                </label>
                <select
                  id={`tree-noleaf-${task.id}`}
                  className="select-input"
                  value={value.noNoLeafId ?? ''}
                  onChange={(e) => onChange({ ...value, noNoLeafId: e.target.value || null })}
                >
                  <option value="">Choose category...</option>
                  {activeCfg.leaves.map((leaf) => (
                    <option key={leaf.id} value={leaf.id}>
                      {leaf.label}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Live Unseen Test Card Trace Table */}
      {runPreview.complete && runPreview.acyclic && runPreview.traces.length > 0 && (
        <div className="trace-table-wrap">
          <table className="data-table">
            <caption>Live unseen test cards trace</caption>
            <thead>
              <tr>
                <th scope="col">Test Item</th>
                <th scope="col">Tree Path</th>
                <th scope="col">Your Tree Output</th>
                <th scope="col">Expected</th>
              </tr>
            </thead>
            <tbody>
              {runPreview.traces.map((tr) => (
                <tr key={tr.itemId}>
                  <td>{tr.name}</td>
                  <td>{tr.path.join(' · ')}</td>
                  <td>
                    <span className={`pill ${tr.correct ? 'pill-ok' : 'pill-warn'}`}>
                      {tr.predictedLeaf}
                    </span>
                  </td>
                  <td>{tr.expectedLeaf}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Test &amp; Check Tree</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={() => onChange(EMPTY_TREE)}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Tree</span>
        </button>
        {task.replayVariant && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onToggleReplay(!replayActive)}
          >
            <RefreshCw size={18} aria-hidden="true" />
            <span>{replayActive ? 'Back to Main' : 'Try Replay Variant'}</span>
          </button>
        )}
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
        hint={activeHint}
        hintLadder={replayActive ? undefined : task.hintLadder}
        mode={mode}
        onRevealWorkedExample={() => setAssisted(true)}
      />
    </div>
  );
}
