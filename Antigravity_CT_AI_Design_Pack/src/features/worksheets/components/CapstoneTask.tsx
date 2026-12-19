import {
  CheckCircle2,
  ClipboardCheck,
  Database,
  Plus,
  Printer,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  DEFAULT_CAPSTONE_ANSWER,
  evaluateCapstone,
  generateSyntheticPracticeDataset,
  parseSafeObservationCsv,
  type CapstoneAnswer,
} from '@/features/engines/capstone/capstoneEngine';
import type { TaskCheckRecord, WorksheetMode } from '@/features/progress/storage';
import type { CapstoneTaskConfig } from '@/features/worksheets/types';
import { HintLadderBox } from './HintLadderBox';

interface CapstoneTaskProps {
  task: CapstoneTaskConfig;
  mode: WorksheetMode;
  savedValue: CapstoneAnswer | null;
  checkRecord?: TaskCheckRecord;
  onChange: (next: CapstoneAnswer) => void;
  onCheck: (record: TaskCheckRecord) => void;
}

export function CapstoneTask({
  task,
  mode,
  savedValue,
  checkRecord,
  onChange,
  onCheck,
}: CapstoneTaskProps) {
  const [assisted, setAssisted] = useState(Boolean(checkRecord?.assisted));
  const [csvDraft, setCsvDraft] = useState('');
  const [csvError, setCsvError] = useState('');
  const [obsLabel, setObsLabel] = useState('');
  const [obsCategory, setObsCategory] = useState('Morning');
  const [obsMetric, setObsMetric] = useState('15');
  const [riskText, setRiskText] = useState('');
  const [riskGroup, setRiskGroup] = useState('');
  const [riskMitigation, setRiskMitigation] = useState('');

  const value: CapstoneAnswer = {
    ...DEFAULT_CAPSTONE_ANSWER,
    ...(savedValue ?? {}),
  };

  const syntheticPracticeRows = useMemo(() => generateSyntheticPracticeDataset(), []);
  const shownRows = value.useSyntheticPractice ? syntheticPracticeRows : value.realObservations;

  const summary = useMemo(() => {
    const count = shownRows.length;
    const sum = shownRows.reduce((s, r) => s + r.metricValue, 0);
    const mean = count > 0 ? Number((sum / count).toFixed(1)) : 0;
    const cats = new Set(shownRows.map((r) => r.category)).size;
    return { count, mean, cats };
  }, [shownRows]);

  const handleAddSingleObservation = () => {
    const lbl = obsLabel.trim().slice(0, 40);
    const num = Number(obsMetric);
    if (!lbl || !Number.isFinite(num)) return;
    onChange({
      ...value,
      useSyntheticPractice: false,
      realObservations: [
        ...value.realObservations,
        {
          id: `obs-${Date.now()}-${value.realObservations.length + 1}`,
          label: lbl,
          category: obsCategory.trim() || 'General',
          metricValue: num,
        },
      ],
    });
    setObsLabel('');
  };

  const handleImportCsv = () => {
    const parsed = parseSafeObservationCsv(csvDraft);
    if (!parsed.ok) {
      setCsvError(parsed.error ?? 'Could not parse CSV.');
      return;
    }
    setCsvError('');
    onChange({
      ...value,
      useSyntheticPractice: false,
      realObservations: [...value.realObservations, ...parsed.rows].slice(0, 250),
    });
    setCsvDraft('');
  };

  const handleAddRisk = () => {
    if (!riskText.trim() || !riskGroup.trim() || !riskMitigation.trim()) return;
    onChange({
      ...value,
      risks: [
        ...value.risks,
        {
          id: `risk-${Date.now()}`,
          risk: riskText.trim().slice(0, 140),
          affectedGroup: riskGroup.trim().slice(0, 60),
          mitigation: riskMitigation.trim().slice(0, 160),
        },
      ],
    });
    setRiskText('');
    setRiskGroup('');
    setRiskMitigation('');
  };

  const handleRemoveRisk = (id: string) => {
    onChange({
      ...value,
      risks: value.risks.filter((r) => r.id !== id),
    });
  };

  const handleCheck = () => {
    const res = evaluateCapstone(value, task.config);
    onCheck({
      passed: res.passed,
      assisted,
      feedback: res.feedback.text,
      status: res.passed ? 'review-pending' : 'needs-revision',
    });
  };

  const handleReset = () => {
    setCsvError('');
    onChange({ ...DEFAULT_CAPSTONE_ANSWER });
  };

  const minObs = task.config.minRealObservations ?? 50;
  const minRisks = task.config.minRisks ?? 3;

  return (
    <div className="card stack-md" aria-labelledby={`task-title-${task.id}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <span className="pill pill-world">
          <ClipboardCheck size={14} aria-hidden="true" />
          <span>
            Community Capstone Workbench · Phase {task.config.phase.toUpperCase()} (
            {task.id.toUpperCase()})
          </span>
        </span>
        {checkRecord && (
          <span
            className={`pill ${
              checkRecord.status === 'review-pending' ? 'pill-ok' : 'pill-warn'
            }`}
          >
            {checkRecord.status === 'review-pending'
              ? 'Criteria Met · Teacher Review Pending'
              : 'Needs More Evidence'}
          </span>
        )}
      </div>

      <h3 id={`task-title-${task.id}`} style={{ marginBottom: 0 }}>
        {task.prompt}
      </h3>

      <div className="banner banner-info" role="note">
        <span>{task.config.disclaimer}</span>
      </div>

      {/* PHASE 1: EMPATHIZE & DEFINE */}
      {task.config.phase === 'define' && (
        <div className="stack-md">
          <fieldset className="stack-sm" style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="form-label">1. Select Your Local Community Challenge Theme</legend>
            <div className="stack-sm">
              {(task.config.challengeThemes ?? []).map((t) => {
                const selected = value.themeId === t.id;
                return (
                  <label
                    key={t.id}
                    className={`choice-option ${selected ? 'choice-option-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`cap-theme-${task.id}`}
                      checked={selected}
                      onChange={() => onChange({ ...value, themeId: t.id })}
                    />
                    <span>
                      <strong>{t.title}</strong> — Stakeholders: {t.stakeholder}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-prob-${task.id}`} className="form-label">
              2. Problem Statement (min 15 characters)
            </label>
            <textarea
              id={`cap-prob-${task.id}`}
              className="text-area"
              rows={2}
              maxLength={280}
              placeholder="Example: Cafeteria dry & wet waste bins get mixed during busy lunch breaks..."
              value={value.problemStatement}
              onChange={(e) => onChange({ ...value, problemStatement: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-need-${task.id}`} className="form-label">
              3. Anonymized Stakeholder Need (min 10 characters — no personal names)
            </label>
            <input
              id={`cap-need-${task.id}`}
              type="text"
              className="text-input"
              maxLength={200}
              placeholder="Example: Kitchen staff & students need clearer sorting signs and peak-time reminders."
              value={value.stakeholderNeed}
              onChange={(e) => onChange({ ...value, stakeholderNeed: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-succ-${task.id}`} className="form-label">
              4. Measurable Success Criterion (min 10 characters)
            </label>
            <input
              id={`cap-succ-${task.id}`}
              type="text"
              className="text-input"
              maxLength={200}
              placeholder="Example: Cut mis-sorted waste items by 30% across a 2-week school audit."
              value={value.successCriterion}
              onChange={(e) => onChange({ ...value, successCriterion: e.target.value })}
            />
          </div>
        </div>
      )}

      {/* PHASE 2: DATA GATHERING (>=50 REAL DE-IDENTIFIED OBSERVATIONS + SEPARATE SYNTHETIC PRACTICE) */}
      {task.config.phase === 'data' && (
        <div className="stack-md">
          <div className="ml-action-bar">
            <button
              type="button"
              className={`btn ${!value.useSyntheticPractice ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={!value.useSyntheticPractice}
              onClick={() => onChange({ ...value, useSyntheticPractice: false })}
            >
              <Database size={16} aria-hidden="true" />
              <span>
                Real De-Identified Observations ({value.realObservations.length} / {minObs})
              </span>
            </button>
            <button
              type="button"
              className={`btn ${value.useSyntheticPractice ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={value.useSyntheticPractice}
              onClick={() => onChange({ ...value, useSyntheticPractice: true })}
            >
              <span>Synthetic Practice Mode (Practice Only — Not Real Data)</span>
            </button>
          </div>

          {value.useSyntheticPractice && (
            <div className="banner banner-warn" role="status">
              <span>
                <strong>Synthetic Practice Mode Active:</strong> These 50 practice rows let you test
                summary math safely, but they do NOT satisfy the Capstone requirement of ≥{minObs}{' '}
                real de-identified classroom/community observations.
              </span>
            </div>
          )}

          <div className="metric-strip">
            <div className="metric-tile">
              <span className="metric-label">
                {value.useSyntheticPractice ? 'Synthetic Practice Rows' : 'Real Observations Logged'}
              </span>
              <strong className="metric-value">
                {summary.count} {value.useSyntheticPractice ? '(Practice Only)' : `/ ${minObs} min`}
              </strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Mean Metric Value</span>
              <strong className="metric-value">{summary.mean}</strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Distinct Categories</span>
              <strong className="metric-value">{summary.cats}</strong>
            </div>
          </div>

          {/* Manual Single Observation Entry */}
          <div className="sim-control-card stack-sm">
            <span className="form-label">Add a Non-Identifying Real Observation</span>
            <div className="meta-row">
              <label htmlFor={`cap-obs-l-${task.id}`} className="sr-only">
                Observation ID or non-identifying label
              </label>
              <input
                id={`cap-obs-l-${task.id}`}
                type="text"
                className="text-input"
                placeholder="Label (e.g. Bin-A-Day1)"
                value={obsLabel}
                onChange={(e) => setObsLabel(e.target.value)}
              />
              <label htmlFor={`cap-obs-c-${task.id}`} className="sr-only">
                Category
              </label>
              <input
                id={`cap-obs-c-${task.id}`}
                type="text"
                className="text-input"
                style={{ maxWidth: 150 }}
                placeholder="Category"
                value={obsCategory}
                onChange={(e) => setObsCategory(e.target.value)}
              />
              <label htmlFor={`cap-obs-m-${task.id}`} className="sr-only">
                Numeric measurement
              </label>
              <input
                id={`cap-obs-m-${task.id}`}
                type="number"
                className="text-input"
                style={{ maxWidth: 110 }}
                value={obsMetric}
                onChange={(e) => setObsMetric(e.target.value)}
              />
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleAddSingleObservation}
              >
                <Plus size={16} aria-hidden="true" />
                <span>Add Row</span>
              </button>
            </div>
          </div>

          {/* Safe CSV Paste/Import */}
          <div className="sim-control-card stack-sm">
            <label htmlFor={`cap-csv-${task.id}`} className="form-label">
              Or Paste De-Identified CSV Rows (<code>label,category,numeric_value</code> — PII
              headers &amp; formulas rejected)
            </label>
            <textarea
              id={`cap-csv-${task.id}`}
              className="text-area"
              rows={3}
              placeholder={'label,category,value\nHallway-Day1,Morning,18\nHallway-Day2,Recess,24'}
              value={csvDraft}
              onChange={(e) => setCsvDraft(e.target.value)}
            />
            {csvError && (
              <div className="banner banner-warn" role="alert">
                <span>{csvError}</span>
              </div>
            )}
            <div className="meta-row">
              <button type="button" className="btn btn-secondary" onClick={handleImportCsv}>
                <Upload size={16} aria-hidden="true" />
                <span>Validate &amp; Append CSV Rows</span>
              </button>
              {value.realObservations.length > 0 && (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => onChange({ ...value, realObservations: [] })}
                >
                  <Trash2 size={16} aria-hidden="true" />
                  <span>Clear Real Rows</span>
                </button>
              )}
            </div>
          </div>

          {/* Preview first 6 rows */}
          {shownRows.length > 0 && (
            <div
              className="table-scroll"
              role="region"
              aria-label="Capstone observation table preview"
              tabIndex={0}
            >
              <table className="data-table">
                <caption>
                  Dataset Preview (showing first {Math.min(6, shownRows.length)} of{' '}
                  {shownRows.length} rows)
                </caption>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Observation Label</th>
                    <th>Category</th>
                    <th>Metric Value</th>
                  </tr>
                </thead>
                <tbody>
                  {shownRows.slice(0, 6).map((r, i) => (
                    <tr key={r.id}>
                      <td>{i + 1}</td>
                      <td>{r.label}</td>
                      <td>{r.category}</td>
                      <td>{r.metricValue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Consent & Provenance */}
          <label className="choice-option">
            <input
              type="checkbox"
              checked={value.consentDeidentifiedChecked}
              onChange={(e) =>
                onChange({ ...value, consentDeidentifiedChecked: e.target.checked })
              }
            />
            <span>
              I confirm every observation is de-identified (no names, phone numbers, faces, or
              private student records) and collected with teacher/school permission.
            </span>
          </label>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-src-${task.id}`} className="form-label">
              Data Source &amp; Collection Method Note (min 10 chars; verified by teacher)
            </label>
            <input
              id={`cap-src-${task.id}`}
              type="text"
              className="text-input"
              maxLength={220}
              placeholder="Example: Counted aggregate recycling items at 4 school bins over 2 weeks with teacher oversight."
              value={value.sourceMethodNote}
              onChange={(e) => onChange({ ...value, sourceMethodNote: e.target.value })}
            />
          </div>
        </div>
      )}

      {/* PHASE 3: PROTOTYPE BUILD */}
      {task.config.phase === 'prototype' && (
        <div className="stack-md">
          <fieldset className="stack-sm" style={{ border: 'none', padding: 0, margin: 0 }}>
            <legend className="form-label">1. Select Your Inline Local Prototype Template</legend>
            <div className="stack-sm">
              {(task.config.prototypeTemplates ?? []).map((tpl) => {
                const selected = value.prototypeTemplateId === tpl.id;
                return (
                  <label
                    key={tpl.id}
                    className={`choice-option ${selected ? 'choice-option-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name={`cap-tpl-${task.id}`}
                      checked={selected}
                      onChange={() => onChange({ ...value, prototypeTemplateId: tpl.id })}
                    />
                    <span>
                      <strong>{tpl.title}:</strong> {tpl.summary}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="sim-control-card stack-sm">
            <label htmlFor={`cap-param-${task.id}`} className="form-label">
              2. Tune Rule Threshold / Neighbour k Parameter:{' '}
              <strong>{value.ruleOrThresholdValue}</strong>
            </label>
            <input
              id={`cap-param-${task.id}`}
              type="range"
              min={1}
              max={100}
              value={value.ruleOrThresholdValue}
              onChange={(e) =>
                onChange({ ...value, ruleOrThresholdValue: Number(e.target.value) })
              }
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-exp-${task.id}`} className="form-label">
              3. Expected Prototype Outcome (min 10 chars)
            </label>
            <textarea
              id={`cap-exp-${task.id}`}
              className="text-area"
              rows={2}
              maxLength={240}
              placeholder="Example: Alert triggers when bin fullness or fan minutes exceed threshold 30..."
              value={value.expectedOutcome}
              onChange={(e) => onChange({ ...value, expectedOutcome: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-act-${task.id}`} className="form-label">
              4. Actual Observed Test Outcome (min 10 chars)
            </label>
            <textarea
              id={`cap-act-${task.id}`}
              className="text-area"
              rows={2}
              maxLength={240}
              placeholder="Example: Worked cleanly on 8/10 classroom test cases; missed 2 dim-light edge cases..."
              value={value.actualObservedOutcome}
              onChange={(e) => onChange({ ...value, actualObservedOutcome: e.target.value })}
            />
          </div>
        </div>
      )}

      {/* PHASE 4: BIAS & FAILURE TESTING (>=3 RISKS + HUMAN MITIGATIONS) */}
      {task.config.phase === 'risks' && (
        <div className="stack-md">
          <div className="meta-row">
            <span className={`pill ${value.risks.length >= minRisks ? 'pill-ok' : 'pill-warn'}`}>
              Documented Risks: {value.risks.length} / {minRisks} minimum required
            </span>
          </div>

          <div className="sim-control-card stack-sm">
            <span className="form-label">Add a Failure or Fairness Risk + Human Safeguard</span>
            <input
              type="text"
              className="text-input"
              aria-label="Failure or fairness risk description"
              placeholder="Risk (e.g. Sensor misreads wet paper on rainy days)"
              value={riskText}
              onChange={(e) => setRiskText(e.target.value)}
            />
            <input
              type="text"
              className="text-input"
              aria-label="Affected group or situation"
              placeholder="Affected group / condition (e.g. Outdoor courtyard bins)"
              value={riskGroup}
              onChange={(e) => setRiskGroup(e.target.value)}
            />
            <input
              type="text"
              className="text-input"
              aria-label="Human safeguard or mitigation"
              placeholder="Human safeguard (e.g. Eco-club captain reviews flagged alerts daily)"
              value={riskMitigation}
              onChange={(e) => setRiskMitigation(e.target.value)}
            />
            <div>
              <button type="button" className="btn btn-secondary" onClick={handleAddRisk}>
                <Plus size={16} aria-hidden="true" />
                <span>Add Risk &amp; Mitigation Row</span>
              </button>
            </div>
          </div>

          {value.risks.length > 0 && (
            <div
              className="table-scroll"
              role="region"
              aria-label="Capstone risk and mitigation table"
              tabIndex={0}
            >
              <table className="data-table">
                <caption>Capstone Failure &amp; Fairness Risk Register</caption>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Failure / Fairness Risk</th>
                    <th>Affected Group</th>
                    <th>Human Safeguard / Mitigation</th>
                    <th>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {value.risks.map((r, idx) => (
                    <tr key={r.id}>
                      <td>{idx + 1}</td>
                      <td>{r.risk}</td>
                      <td>{r.affectedGroup}</td>
                      <td>{r.mitigation}</td>
                      <td>
                        <button
                          type="button"
                          className="icon-btn"
                          aria-label={`Remove risk ${idx + 1}`}
                          onClick={() => handleRemoveRisk(r.id)}
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* PHASE 5: CAPSTONE DEMO DAY PITCH BOARD & ETHICS CARD */}
      {task.config.phase === 'demo' && (
        <div className="stack-md">
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-pt-${task.id}`} className="form-label">
              1. Team Capstone Pitch Title (min 5 chars)
            </label>
            <input
              id={`cap-pt-${task.id}`}
              type="text"
              className="text-input"
              maxLength={100}
              placeholder="Example: Smart Classroom Resource Saver"
              value={value.pitchTitle}
              onChange={(e) => onChange({ ...value, pitchTitle: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-ps-${task.id}`} className="form-label">
              2. 5-Minute Live Demo Summary (Problem, ≥50 Real Observations, Prototype Results — min
              20 chars)
            </label>
            <textarea
              id={`cap-ps-${task.id}`}
              className="text-area"
              rows={3}
              maxLength={400}
              placeholder="Summarise your community problem, non-identifying dataset findings, and live local prototype results..."
              value={value.pitchSummary}
              onChange={(e) => onChange({ ...value, pitchSummary: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-ec-${task.id}`} className="form-label">
              3. Ethics Card Commitment (Privacy, Inclusion &amp; Limitations — min 15 chars)
            </label>
            <textarea
              id={`cap-ec-${task.id}`}
              className="text-area"
              rows={2}
              maxLength={300}
              placeholder="Example: Zero personal student data collected; known failure cases disclosed openly."
              value={value.ethicsCommitment}
              onChange={(e) => onChange({ ...value, ethicsCommitment: e.target.value })}
            />
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor={`cap-ho-${task.id}`} className="form-label">
              4. Human Oversight Rule (Who reviews decisions &amp; overrides errors — min 10 chars)
            </label>
            <input
              id={`cap-ho-${task.id}`}
              type="text"
              className="text-input"
              maxLength={220}
              placeholder="Example: Teachers and eco-club students review alerts before any school rule changes."
              value={value.humanOversightRule}
              onChange={(e) => onChange({ ...value, humanOversightRule: e.target.value })}
            />
          </div>
        </div>
      )}

      <div className="meta-row no-print">
        <button type="button" className="btn btn-primary" onClick={handleCheck}>
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>Validate &amp; Save Capstone Phase</span>
        </button>
        {task.config.phase === 'demo' && (
          <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" />
            <span>Print Pitch Board (A4)</span>
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={handleReset}>
          <RotateCcw size={18} aria-hidden="true" />
          <span>Reset Phase</span>
        </button>
      </div>

      {checkRecord && (
        <div
          className={`banner ${
            checkRecord.status === 'review-pending' ? 'banner-ok' : 'banner-warn'
          }`}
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
