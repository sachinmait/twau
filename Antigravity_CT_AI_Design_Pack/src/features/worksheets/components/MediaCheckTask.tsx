import { CheckCircle2, RotateCcw, SearchCheck, XCircle } from 'lucide-react';
import { useState } from 'react';
import {
  evaluateMediaCheck,
  type MediaCase,
  type MediaCaseAnswer,
  type MediaCheckAnswer,
} from '@/features/engines/mediaCheck/mediaCheckEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { MediaCheckTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface MediaCheckTaskProps {
  task: MediaCheckTaskConfig;
  mode: WorksheetMode;
  savedValue: MediaCheckAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: MediaCheckAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

const EMPTY_CASE: MediaCaseAnswer = {
  flaggedClueIds: [],
  verdictId: null,
  stopChecked: false,
  lookChecked: false,
  askChecked: false,
};

function FictionalSceneIllustration({ kind }: { kind: MediaCase['sceneKind'] }) {
  if (kind === 'flying-elephant') {
    return (
      <svg viewBox="0 0 280 140" role="img" aria-label="Fictional classroom drawing of a purple elephant with tiny butterfly wings floating above clouds" style={{ width: '100%', maxWidth: 280, borderRadius: 10, border: '2px solid var(--border-subtle)', background: '#E7F0FF' }}>
        <ellipse cx="70" cy="112" rx="45" ry="18" fill="#FFFFFF" />
        <ellipse cx="205" cy="108" rx="52" ry="20" fill="#FFFFFF" />
        <ellipse cx="110" cy="54" rx="22" ry="12" transform="rotate(-25 110 54)" fill="#FCD34D" stroke="#17253A" strokeWidth="2" />
        <ellipse cx="168" cy="54" rx="22" ry="12" transform="rotate(25 168 54)" fill="#FCD34D" stroke="#17253A" strokeWidth="2" />
        <ellipse cx="140" cy="70" rx="34" ry="24" fill="#A5B4FC" stroke="#17253A" strokeWidth="2.5" />
        <circle cx="170" cy="60" r="16" fill="#A5B4FC" stroke="#17253A" strokeWidth="2.5" />
        <path d="M184 62 Q196 70 190 80" stroke="#17253A" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="174" cy="56" r="2.5" fill="#17253A" />
      </svg>
    );
  }
  if (kind === 'six-finger-poster') {
    return (
      <svg viewBox="0 0 280 140" role="img" aria-label="Fictional classroom illustration of a cartoon hand with six fingers next to a mismatched shadow" style={{ width: '100%', maxWidth: 280, borderRadius: 10, border: '2px solid var(--border-subtle)', background: '#FFF1E8' }}>
        <rect x="82" y="64" width="62" height="50" rx="16" fill="#FDBA74" stroke="#17253A" strokeWidth="2.5" />
        {[82, 93, 104, 115, 126, 137].map((x, idx) => (
          <rect key={x} x={x} y={24 + (idx === 0 || idx === 5 ? 16 : 4)} width="9" height="44" rx="4.5" fill="#FDBA74" stroke="#17253A" strokeWidth="2" />
        ))}
        <circle cx="215" cy="42" r="18" fill="#FCD34D" stroke="#B45309" strokeWidth="2" />
        <ellipse cx="220" cy="112" rx="30" ry="9" fill="#94A3B8" opacity="0.6" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 280 140" role="img" aria-label="Fictional unverified message card showing an unknown sender icon and a magnifying glass" style={{ width: '100%', maxWidth: 280, borderRadius: 10, border: '2px solid var(--border-subtle)', background: '#F0E8F8' }}>
      <rect x="24" y="20" width="232" height="100" rx="14" fill="#FFFFFF" stroke="#66418A" strokeWidth="2.5" />
      <circle cx="58" cy="54" r="16" fill="#DFCEF2" stroke="#66418A" strokeWidth="2" />
      <rect x="86" y="42" width="144" height="10" rx="5" fill="#BFA3DC" />
      <rect x="86" y="60" width="110" height="10" rx="5" fill="#E2E8F0" />
      <rect x="44" y="88" width="160" height="10" rx="5" fill="#E2E8F0" />
      <circle cx="222" cy="92" r="16" fill="#E7F0FF" stroke="#174EA6" strokeWidth="3" />
      <line x1="234" y1="104" x2="246" y2="116" stroke="#174EA6" strokeWidth="4" strokeLinecap="round" />
    </svg>
  );
}

export function MediaCheckTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: MediaCheckTaskProps) {
  const value = savedValue ?? {};
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));

  const updateCase = (caseId: string, updater: (prev: MediaCaseAnswer) => MediaCaseAnswer) => {
    const current = value[caseId] ?? EMPTY_CASE;
    onChange({ ...value, [caseId]: updater(current) });
  };

  const handleCheck = () => {
    const res = evaluateMediaCheck(value, task.config);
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
          <SearchCheck size={14} aria-hidden="true" />
          <span>Stop–Look–Ask Media Lab ({task.id.toUpperCase()})</span>
        </span>
        {checkRecord && (
          <span className={`pill ${checkRecord.passed ? 'pill-ok' : 'pill-warn'}`}>
            {checkRecord.passed ? 'Verification Complete' : 'Needs Review'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="stack-md">
        {task.config.cases.map((c) => {
          const a = value[c.id] ?? EMPTY_CASE;
          return (
            <div key={c.id} className="flowchart-stage stack-sm">
              <div className="meta-row">
                <strong>{c.title}</strong>
                <span className="pill pill-warn">{c.fictionalTag}</span>
              </div>

              <div className="grid-workbench">
                <FictionalSceneIllustration kind={c.sceneKind} />
                <div className="stack-sm">
                  <p style={{ marginBottom: 0 }}>
                    <strong>Claim / Caption:</strong> &ldquo;{c.caption}&rdquo;
                  </p>
                  <p style={{ marginBottom: 0, fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                    <strong>Source tag:</strong> {c.sourceInfo}
                  </p>
                </div>
              </div>

              <div className="stack-sm">
                <span className="form-label">Flag clues to check (remember: visual oddities are clues, not final proof!)</span>
                <div className="meta-row">
                  {c.clues.map((clue) => {
                    const checked = a.flaggedClueIds.includes(clue.id);
                    return (
                      <button
                        key={clue.id}
                        type="button"
                        aria-pressed={checked}
                        className={`btn ${checked ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() =>
                          updateCase(c.id, (prev) => ({
                            ...prev,
                            flaggedClueIds: checked
                              ? prev.flaggedClueIds.filter((id) => id !== clue.id)
                              : [...prev.flaggedClueIds, clue.id],
                          }))
                        }
                      >
                        {clue.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {task.config.requireStopLookAskSteps && (
                <div className="meta-row">
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={a.stopChecked}
                      onChange={(e) =>
                        updateCase(c.id, (prev) => ({ ...prev, stopChecked: e.target.checked }))
                      }
                    />
                    <span>1. STOP before forwarding</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={a.lookChecked}
                      onChange={(e) =>
                        updateCase(c.id, (prev) => ({ ...prev, lookChecked: e.target.checked }))
                      }
                    />
                    <span>2. LOOK at the source &amp; evidence</span>
                  </label>
                  <label className="checkbox-row">
                    <input
                      type="checkbox"
                      checked={a.askChecked}
                      onChange={(e) =>
                        updateCase(c.id, (prev) => ({ ...prev, askChecked: e.target.checked }))
                      }
                    />
                    <span>3. ASK a teacher or trusted adult</span>
                  </label>
                </div>
              )}

              <div className="stack-sm">
                <span className="form-label">Best verification conclusion</span>
                <div className="choice-grid" role="radiogroup" aria-label={`Conclusion for ${c.title}`}>
                  {c.verdictOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={a.verdictId === opt.id}
                      className={`choice-card ${a.verdictId === opt.id ? 'choice-card-selected' : ''}`}
                      onClick={() =>
                        updateCase(c.id, (prev) => ({ ...prev, verdictId: opt.id }))
                      }
                    >
                      <span className="choice-dot" aria-hidden="true" />
                      <span>{opt.text}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="meta-row">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Check Verification</span>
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
