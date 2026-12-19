import { BookOpenCheck, CheckCircle2, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import {
  evaluateFactCheck,
  type FactCheckAnswer,
  type FactVerdict,
} from '@/features/engines/factCheck/factCheckEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { FactCheckTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface FactCheckTaskProps {
  task: FactCheckTaskConfig;
  mode: WorksheetMode;
  savedValue: FactCheckAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: FactCheckAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function FactCheckTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: FactCheckTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const value: FactCheckAnswer = savedValue ?? { verdicts: {}, citedSources: {} };

  const setVerdict = (claimId: string, verdict: FactVerdict) => {
    onChange({
      ...value,
      verdicts: { ...value.verdicts, [claimId]: verdict },
    });
  };

  const setCitation = (claimId: string, sourceId: string) => {
    onChange({
      ...value,
      citedSources: { ...value.citedSources, [claimId]: sourceId },
    });
  };

  const handleCheck = () => {
    const res = evaluateFactCheck(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'checked' : 'needs-revision',
    });
  };

  const handleReset = () => {
    onChange({ verdicts: {}, citedSources: {} });
  };

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <BookOpenCheck size={14} aria-hidden="true" />
          <span>AI Fact-Checker &amp; Source Audit Lab ({task.id.toUpperCase()})</span>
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

      {/* Reviewed Local Source Cards */}
      <section className="stack-sm" aria-label="Reviewed classroom source cards">
        <h4 style={{ marginBottom: 0 }}>1. Reviewed Classroom Reference Cards</h4>
        <div className="source-cards-grid">
          {task.config.sources.map((src) => (
            <article key={src.id} className="sim-control-card stack-sm">
              <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                <strong>{src.title}</strong>
                <span className="pill">{src.id.toUpperCase()}</span>
              </div>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                Source: {src.origin}
              </span>
              <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>{src.excerpt}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Claim-Evidence-Citation Table */}
      <div
        className="table-scroll"
        role="region"
        aria-label="Claim evidence citation audit table"
        tabIndex={0}
      >
        <table className="data-table">
          <caption>2. Audit Each AI-Generated Claim Against the Reference Cards</caption>
          <thead>
            <tr>
              <th>Claim to Verify</th>
              <th>Verification Verdict</th>
              <th>Source Citation</th>
            </tr>
          </thead>
          <tbody>
            {task.config.claims.map((claim) => (
              <tr key={claim.id}>
                <td>
                  <div className="stack-sm" style={{ gap: 4 }}>
                    <span className="pill" style={{ width: 'fit-content' }}>
                      {claim.contextTag}
                    </span>
                    <span>&ldquo;{claim.claimText}&rdquo;</span>
                  </div>
                </td>
                <td>
                  <label htmlFor={`fc-v-${task.id}-${claim.id}`} className="sr-only">
                    Verdict for {claim.contextTag}
                  </label>
                  <select
                    id={`fc-v-${task.id}-${claim.id}`}
                    className="select-input"
                    value={value.verdicts[claim.id] ?? ''}
                    onChange={(e) => setVerdict(claim.id, e.target.value as FactVerdict)}
                  >
                    <option value="">Choose verdict...</option>
                    <option value="supported">Supported by Source</option>
                    <option value="contradicted">Contradicted (Hallucination / Error)</option>
                    <option value="insufficient-evidence">Insufficient Evidence</option>
                  </select>
                </td>
                <td>
                  <label htmlFor={`fc-s-${task.id}-${claim.id}`} className="sr-only">
                    Source citation for {claim.contextTag}
                  </label>
                  <select
                    id={`fc-s-${task.id}-${claim.id}`}
                    className="select-input"
                    value={value.citedSources[claim.id] ?? ''}
                    onChange={(e) => setCitation(claim.id, e.target.value)}
                  >
                    <option value="">Choose source...</option>
                    {task.config.sources.map((src) => (
                      <option key={src.id} value={src.id}>
                        {src.id.toUpperCase()} — {src.title}
                      </option>
                    ))}
                    <option value="none">No matching verified source</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Verify Fact-Check Table</span>
        </button>
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Audit</span>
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
