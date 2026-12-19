import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  PauseCircle,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { KidIcon } from '@/components/KidIcon';
import { computeMissionMastery } from '@/features/adaptive/adaptiveEngine';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import {
  COMPANIONS,
  getGradeCompanionLine,
  getStageMentor,
} from '@/features/companions/companions';
import { ENGINE_LABELS, formatMinutes, getMissionById } from '@/features/curriculum/curriculum';
import type { MissionContext } from '@/features/curriculum/types';
import { useProgress } from '@/features/progress/ProgressContext';
import {
  computeMissionProgress,
  type MissionDraft,
} from '@/features/progress/storage';
import {
  ReviewMyWorkPanel,
  WorksheetCanvas,
} from '@/features/worksheets/WorksheetCanvas';
import type { MissionLessonConfig, MissionStepId } from '@/features/worksheets/types';
import { WatchAndLearnCard } from './WatchAndLearnCard';

const STEPS: { id: MissionStepId; label: string; stageHint: string }[] = [
  { id: 'connect', label: '1. Connect', stageHint: 'Discover & Understand' },
  { id: 'offline', label: '2. Offline', stageHint: 'Hands-On Exploration' },
  { id: 'play', label: '3. Play', stageHint: 'Watch & Guided Practice' },
  { id: 'challenge', label: '4. Challenge', stageHint: 'Independent Challenge' },
  { id: 'reflect', label: '5. Reflect', stageHint: 'Explain & Self-Check' },
  { id: 'artifact', label: '6. Artifact', stageHint: 'Create & Progress' },
];

function requiresAdultSupervision(config: MissionLessonConfig): boolean {
  const combined = `${config.offline.summary} ${config.offline.safetyNote}`.toLowerCase();
  return /electrical|switch|interview|staff|scissors|scale|outdoor|supervis|adult|guardian|teacher permission/.test(
    combined,
  );
}

interface MissionShellProps {
  ctx: MissionContext;
  config: MissionLessonConfig;
}

export function MissionShell({ ctx, config }: MissionShellProps) {
  const { grade, unit, mission, previousMissionId, nextMissionId } = ctx;
  const {
    envelope,
    storageStatus,
    getMissionDraft,
    saveMissionDraft,
    resetMissionDraft,
    setLastVisitedRoute,
  } = useProgress();

  const draft = getMissionDraft(config);
  const progress = computeMissionProgress(draft, config);
  const mastery = computeMissionMastery(draft, config);
  const preferredCompanion = COMPANIONS[envelope.preferences.companionId];
  const needsAdult = requiresAdultSupervision(config);

  const [showReview, setShowReview] = useState(false);
  const [paused, setPaused] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [showConceptEarly, setShowConceptEarly] = useState(false);
  const [dismissedRecap, setDismissedRecap] = useState(false);

  useEffect(() => {
    setLastVisitedRoute(`/mission/${mission.id}`);
  }, [mission.id, setLastVisitedRoute]);

  const updateDraft = (updater: (prev: MissionDraft) => MissionDraft) => {
    const next = updater(draft);
    saveMissionDraft(config, next);
  };

  const setActiveStep = (step: MissionStepId) => {
    setShowReview(false);
    updateDraft((prev) => ({ ...prev, activeStep: step }));
  };

  const currentStepIndex = STEPS.findIndex((s) => s.id === draft.activeStep);

  const isStepDone = (stepId: MissionStepId): boolean => {
    if (stepId === 'connect') return Boolean(draft.connectPredictionId);
    if (stepId === 'offline') {
      return draft.offlineCompleted || draft.offlineObservation.trim().length > 0;
    }
    const stepTasks = config.worksheet.filter((t) => t.step === stepId);
    if (stepTasks.length === 0) return false;
    return stepTasks.every((t) => {
      const rec = draft.checks[t.id];
      return rec && (rec.status === 'checked' || rec.status === 'review-pending');
    });
  };

  const tara = getStageMentor('discover');
  const binni = getStageMentor('practice');
  const kiko = getStageMentor('challenge');
  const nila = getStageMentor('reflect');

  const understandConcept = config.understand ?? {
    conceptTitle: `Key Idea: ${config.title}`,
    explanation: config.connect.story,
    everydayExample: config.scenario,
    keyRule: config.connect.predictionNote,
  };

  const advancedExtensionText =
    config.advancedExtension ??
    config.teacher.differentiation.find((d) => /extension/i.test(d)) ??
    'Create one original test case of your own and verify whether the rule still holds.';

  return (
    <div className={`stack-lg ${grade.grade >= 5 ? 'band-senior' : 'band-junior'}`}>
      <nav className="breadcrumbs no-print" aria-label="Breadcrumb">
        <Link to="/">Quest Trail</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/grade/${grade.grade}`}>Grade {grade.grade}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/grade/${grade.grade}/unit/${unit.id}`}>Unit {unit.id}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{mission.id}</span>
      </nav>

      {/* Welcome-Back Recap Banner when returning after a break */}
      {mastery.returningAfterBreak && !dismissedRecap && (
        <section className="adaptive-mentor-strip no-print" aria-label="Welcome back recap">
          <CompanionAvatar companionId={tara.id} expression="explaining" size={54} />
          <div className="stack-sm" style={{ gap: 4, flex: 1 }}>
            <strong>
              Welcome back — {tara.name} ({tara.mentorTitle})
            </strong>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
              Quick recap: In <strong>{config.title}</strong>, you are working on{' '}
              {config.objective.toLowerCase()} Your saved progress is intact ({mastery.masteryLabel}).
            </p>
            <div className="meta-row">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setDismissedRecap(true)}
              >
                Resume where I left off
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setDismissedRecap(true);
                  setActiveStep('connect');
                }}
              >
                Revisit Discover &amp; Understand
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Mission Header */}
      <section className="card stack-sm" aria-labelledby="mission-heading">
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <div className="meta-row">
            <span className="pill pill-world">{mission.id}</span>
            <span className="pill">
              <Calendar size={14} aria-hidden="true" />
              <span>
                Weeks {mission.weeks[0]}–{mission.weeks[1]}
              </span>
            </span>
            <span className="pill">{ENGINE_LABELS[mission.engine]}</span>
            <span className="pill">
              <Clock size={14} aria-hidden="true" />
              <span>
                Suggested budget: {formatMinutes(mission.pluggedMinutes)} digital ·{' '}
                {formatMinutes(mission.unpluggedMinutes)} offline
              </span>
            </span>
          </div>

          <div className="meta-row no-print">
            <span
              className="pill pill-world"
              aria-label={`Evidence stars earned: ${progress.stars} of 3`}
            >
              <Star size={14} aria-hidden="true" />
              <span>{progress.stars} / 3 stars</span>
            </span>
            <span className={`pill ${mastery.demonstratedMastery ? 'pill-ok' : ''}`}>
              {mastery.masteryLabel}
            </span>
            {storageStatus === 'ready' && (
              <span className="pill pill-ok">Saved on this browser</span>
            )}
          </div>
        </div>

        <h1 id="mission-heading" style={{ marginBottom: 4 }}>
          {config.title}
        </h1>
        <div className="meta-row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <p style={{ marginBottom: 0 }}>{config.objective}</p>
          <ReadAloudButton
            text={`${config.title}. Objective: ${config.objective}`}
            label="Listen to objective"
          />
        </div>

        {/* Guided / Independent mode & Pause / Review controls */}
        <div className="meta-row no-print" style={{ justifyContent: 'space-between', paddingTop: 6 }}>
          <div className="segmented-bar" role="group" aria-label="Worksheet support mode">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={draft.mode === 'guided'}
              onClick={() => updateDraft((prev) => ({ ...prev, mode: 'guided' }))}
            >
              Guided Mode
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={draft.mode === 'independent'}
              onClick={() => updateDraft((prev) => ({ ...prev, mode: 'independent' }))}
            >
              Independent Mode
            </button>
          </div>

          <div className="meta-row">
            <button
              type="button"
              className="btn btn-secondary"
              aria-pressed={showReview}
              onClick={() => setShowReview((v) => !v)}
            >
              <ClipboardList size={18} aria-hidden="true" />
              <span>{showReview ? 'Back to Current Step' : 'Review My Work'}</span>
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-pressed={paused}
              onClick={() => setPaused((v) => !v)}
            >
              <PauseCircle size={18} aria-hidden="true" />
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </button>
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={18} aria-hidden="true" />
              <span>Print (A4)</span>
            </button>
          </div>
        </div>

        {/* Interactive 6-Step Rail mapped to the 8-Stage Self-Learning Cycle */}
        <nav aria-label="Mission steps" className="no-print">
          <ol className="step-rail">
            {STEPS.map((step) => {
              const active = !showReview && draft.activeStep === step.id;
              const done = isStepDone(step.id);
              return (
                <li key={step.id}>
                  <button
                    type="button"
                    className={`step-chip ${active ? 'step-chip-active' : ''} ${
                      done ? 'step-chip-done' : ''
                    }`}
                    aria-current={active ? 'step' : undefined}
                    title={step.stageHint}
                    onClick={() => setActiveStep(step.id)}
                  >
                    {done && <CheckCircle2 size={15} aria-hidden="true" />}
                    <span>{step.label}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      </section>

      {/* Pause Panel */}
      {paused && (
        <section className="banner banner-info stack-sm no-print" aria-label="Paused">
          <strong>Mission Paused. Take a screen break whenever you need one.</strong>
          <p style={{ marginBottom: 0 }}>
            {storageStatus === 'ready'
              ? 'Your current worksheet draft is saved in this browser. You can resume here or return to the unit map.'
              : 'Guest session active: keep this tab open to retain your in-memory draft.'}
          </p>
          <div className="meta-row">
            <button type="button" className="btn btn-primary" onClick={() => setPaused(false)}>
              Resume Mission
            </button>
            <Link to={`/grade/${grade.grade}/unit/${unit.id}`} className="btn btn-secondary">
              Return to Unit {unit.id}
            </Link>
          </div>
        </section>
      )}

      {/* Main Step Content OR Review My Work */}
      {!paused &&
        (showReview ? (
          <ReviewMyWorkPanel
            config={config}
            draft={draft}
            onJumpToStep={(step) => setActiveStep(step)}
          />
        ) : (
          <div className="stack-md">
            {/* Step 1: STAGE A (DISCOVER) & STAGE B (UNDERSTAND) — Led by Tara · Concept Mentor */}
            {draft.activeStep === 'connect' && (
              <div className="stack-md">
                <section className="card stack-md" aria-labelledby="connect-heading">
                  <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                    <span className="pill pill-world">Stage A · Discover</span>
                    <ReadAloudButton
                      text={`${config.scenario} ${config.connect.predictionQuestion}`}
                      label="Listen"
                    />
                  </div>

                  <div className="companion-bubble">
                    <CompanionAvatar
                      companionId={tara.id}
                      expression={draft.connectPredictionId ? 'recognising' : 'explaining'}
                      size={64}
                      animated
                    />
                    <div>
                      <strong>
                        {tara.name} · {tara.mentorTitle}
                      </strong>
                      <p style={{ marginBottom: 4 }}>{config.scenario}</p>
                      <p
                        style={{
                          marginBottom: 0,
                          fontSize: 'var(--text-xs)',
                          color: 'var(--world-dark)',
                        }}
                      >
                        {preferredCompanion.id !== tara.id
                          ? `${preferredCompanion.name}'s tip: ${getGradeCompanionLine(
                              preferredCompanion.id,
                              grade.grade,
                            )}`
                          : getGradeCompanionLine(tara.id, grade.grade)}
                      </p>
                    </div>
                  </div>

                  <h2 id="connect-heading" style={{ fontSize: '1.25rem', marginBottom: 0 }}>
                    Observe and Predict
                  </h2>
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
                    <strong>Subject link:</strong> {config.connect.priorLink}
                  </p>
                  {previousMissionId && (
                    <p
                      className="no-print"
                      style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}
                    >
                      <strong>Need a refresher first?</strong>{' '}
                      <Link to={`/mission/${previousMissionId}`}>
                        Revisit {previousMissionId}:{' '}
                        {getMissionById(previousMissionId)?.mission.title ?? 'Previous mission'}
                      </Link>{' '}
                      (your saved progress stays intact).
                    </p>
                  )}

                  <div className="stack-sm">
                    <strong id="predict-prompt">{config.connect.predictionQuestion}</strong>
                    <div className="choice-grid" role="radiogroup" aria-labelledby="predict-prompt">
                      {config.connect.predictionOptions.map((opt) => {
                        const picked = draft.connectPredictionId === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            role="radio"
                            aria-checked={picked}
                            className={`choice-card ${picked ? 'choice-card-selected' : ''}`}
                            onClick={() =>
                              updateDraft((prev) => ({ ...prev, connectPredictionId: opt.id }))
                            }
                          >
                            <span className="choice-dot" aria-hidden="true" />
                            <span>{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {!draft.connectPredictionId && !showConceptEarly && (
                    <div className="no-print">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => setShowConceptEarly(true)}
                      >
                        Show concept explanation (Stage B)
                      </button>
                    </div>
                  )}

                  {draft.connectPredictionId && (
                    <div className="banner banner-ok" role="status">
                      <CheckCircle2
                        size={20}
                        aria-hidden="true"
                        style={{ flexShrink: 0, marginTop: 2 }}
                      />
                      <span>{config.connect.predictionNote}</span>
                    </div>
                  )}
                </section>

                {/* Stage B: Understand (Concise Concept Card revealed after prediction or on request) */}
                {(draft.connectPredictionId || showConceptEarly) && (
                  <section className="card stack-sm" aria-labelledby="understand-heading">
                    <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                      <span className="pill pill-world">
                        <KidIcon name="lightbulb" size={14} />
                        <span>Stage B · Understand</span>
                      </span>
                      <ReadAloudButton
                        text={`${understandConcept.conceptTitle}. ${understandConcept.explanation}. Key rule: ${understandConcept.keyRule}`}
                        label="Listen to explanation"
                      />
                    </div>
                    <h2 id="understand-heading" style={{ fontSize: '1.2rem', marginBottom: 0 }}>
                      {understandConcept.conceptTitle}
                    </h2>
                    <p style={{ marginBottom: 0 }}>{understandConcept.explanation}</p>
                    <div className="code-rule-box">
                      <strong>Key principle to remember:</strong>
                      <span>{understandConcept.keyRule}</span>
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Step 2: OFFLINE — Self-Guided Hands-On Activity with Materials & Supervision Tag */}
            {draft.activeStep === 'offline' && (
              <section className="card stack-md" aria-labelledby="offline-heading">
                <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                  <div className="meta-row">
                    <span className="pill pill-world">Hands-On Away From Screen</span>
                    <span className="pill">
                      Suggested offline time: {formatMinutes(mission.unpluggedMinutes)}
                    </span>
                    <span className={`pill ${needsAdult ? 'pill-warn' : 'pill-ok'}`}>
                      <ShieldCheck size={14} aria-hidden="true" />
                      <span>
                        {needsAdult
                          ? 'Adult supervision recommended'
                          : 'Can be done independently at your desk'}
                      </span>
                    </span>
                  </div>
                  <ReadAloudButton
                    text={`Offline hands-on activity. ${config.offline.summary}. Materials: ${config.teacher.materials.join(', ')}`}
                    label="Listen"
                  />
                </div>

                <div className="companion-bubble">
                  <CompanionAvatar companionId={binni.id} expression="demonstrating" size={56} />
                  <div>
                    <strong>
                      {binni.name} · {binni.mentorTitle}
                    </strong>
                    <p style={{ marginBottom: 0 }}>{config.offline.summary}</p>
                  </div>
                </div>

                <h2 id="offline-heading" style={{ fontSize: '1.25rem', marginBottom: 0 }}>
                  Explore Offline First
                </h2>

                <div className="sim-control-card stack-sm">
                  <strong>Materials needed:</strong>
                  <ul style={{ margin: '2px 0 0 18px', padding: 0 }}>
                    {config.teacher.materials.map((m) => (
                      <li key={m}>{m}</li>
                    ))}
                  </ul>
                  {needsAdult && (
                    <p style={{ margin: '6px 0 0', fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
                      <strong>Independent alternative if studying alone:</strong>{' '}
                      {config.teacher.noDeviceOption}
                    </p>
                  )}
                </div>

                <div className="banner banner-warn">
                  <strong>Safety &amp; guidance note:</strong> {config.offline.safetyNote}
                </div>

                <div className="stack-sm">
                  <strong>Hands-on steps (tick off after trying them away from the screen):</strong>
                  {config.offline.checklist.map((stepText, idx) => (
                    <label key={stepText} className="checkbox-row">
                      <input
                        type="checkbox"
                        checked={Boolean(draft.offlineChecklist[idx])}
                        onChange={(e) => {
                          const nextList = config.offline.checklist.map((_, i) =>
                            i === idx ? e.target.checked : Boolean(draft.offlineChecklist[i]),
                          );
                          updateDraft((prev) => ({
                            ...prev,
                            offlineChecklist: nextList,
                            offlineCompleted: nextList.some(Boolean),
                          }));
                        }}
                      />
                      <span>{stepText}</span>
                    </label>
                  ))}
                </div>

                <div className="stack-sm">
                  <label htmlFor="offline-obs-input" className="form-label">
                    {config.offline.recordingPrompt}
                  </label>
                  <div className="meta-row">
                    {config.offline.observationChips.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                          updateDraft((prev) => ({
                            ...prev,
                            offlineObservation: chip,
                            offlineCompleted: true,
                          }))
                        }
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                  <textarea
                    id="offline-obs-input"
                    className="text-area"
                    rows={2}
                    maxLength={280}
                    placeholder="Record an observation from your hands-on task (no personal names)..."
                    value={draft.offlineObservation}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        offlineObservation: e.target.value,
                        offlineCompleted:
                          e.target.value.trim().length > 0 || prev.offlineChecklist.some(Boolean),
                      }))
                    }
                  />
                </div>

                <div className="meta-row no-print">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => window.print()}
                  >
                    <Printer size={18} aria-hidden="true" />
                    <span>Print Offline Card Sheet (A4)</span>
                  </button>
                </div>
              </section>
            )}

            {/* Step 3: STAGE C (WATCH & LEARN) + STAGE D (GUIDED PRACTICE) — Led by Binni */}
            {draft.activeStep === 'play' && (
              <div className="stack-md">
                <WatchAndLearnCard
                  config={config}
                  grade={grade.grade}
                  reducedMotion={envelope.preferences.reducedMotion}
                  onCompletedWatch={() =>
                    updateDraft((prev) => ({ ...prev, watchedExample: true }))
                  }
                />
                <WorksheetCanvas
                  config={config}
                  draft={draft}
                  stepFilter="play"
                  onUpdateDraft={updateDraft}
                />
              </div>
            )}

            {/* Step 4: STAGE E (INDEPENDENT CHALLENGE) & STAGE F (REMEDIATION) — Led by Kiko */}
            {draft.activeStep === 'challenge' && (
              <div className="stack-md">
                <div className="adaptive-mentor-strip no-print">
                  <CompanionAvatar
                    companionId={kiko.id}
                    expression={mastery.demonstratedMastery ? 'recognising' : 'thinking'}
                    size={52}
                  />
                  <div>
                    <strong>
                      {kiko.name} · {kiko.mentorTitle} (Stage E · Independent Challenge)
                    </strong>
                    <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                      Apply what you practised to this new problem on your own. Solutions stay hidden
                      until you test your answer; use Need Help only if you need a clue.
                    </p>
                  </div>
                </div>

                <WorksheetCanvas
                  config={config}
                  draft={draft}
                  stepFilter="challenge"
                  onUpdateDraft={updateDraft}
                />

                {/* Optional Advanced Challenge unlocked once conceptual mastery is demonstrated */}
                {mastery.offerAdvancedChallenge && (
                  <section className="card stack-sm" aria-labelledby="advanced-ext-heading">
                    <div className="meta-row">
                      <span className="pill pill-ok">
                        <Sparkles size={14} aria-hidden="true" />
                        <span>Optional Mastery Extension</span>
                      </span>
                      <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                        Unlocked by independent mastery (optional, no penalty)
                      </span>
                    </div>
                    <h3 id="advanced-ext-heading" style={{ marginBottom: 0 }}>
                      Go Further with {nila.name}
                    </h3>
                    <p style={{ marginBottom: 0 }}>{advancedExtensionText}</p>
                  </section>
                )}
              </div>
            )}

            {/* Steps 5–6: STAGE G (REFLECT & CREATE) & STAGE H (PROGRESS) — Led by Nila */}
            {(draft.activeStep === 'reflect' || draft.activeStep === 'artifact') && (
              <div className="stack-md">
                <div className="adaptive-mentor-strip no-print">
                  <CompanionAvatar
                    companionId={nila.id}
                    expression={draft.activeStep === 'artifact' ? 'recognising' : 'explaining'}
                    size={52}
                  />
                  <div>
                    <strong>
                      {nila.name} · {nila.mentorTitle} (
                      {draft.activeStep === 'reflect'
                        ? 'Stage G · Reflect and Evaluate'
                        : 'Stage G & H · Create Artifact & Passport Progress'}
                      )
                    </strong>
                    <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                      {draft.activeStep === 'reflect'
                        ? 'Explain what you discovered in your own words. Open-ended reasoning is checked with the self-evaluation rubric and teacher review rather than automated scoring.'
                        : 'Assemble your mission artifact below. Objective checks and independent mastery update your Learning Passport automatically.'}
                    </p>
                  </div>
                </div>

                <WorksheetCanvas
                  config={config}
                  draft={draft}
                  stepFilter={draft.activeStep}
                  onUpdateDraft={updateDraft}
                />

                {/* Stage H: Progress Summary on Artifact step */}
                {draft.activeStep === 'artifact' && (
                  <section className="card stack-sm no-print" aria-labelledby="stage-h-heading">
                    <h3 id="stage-h-heading" style={{ marginBottom: 0 }}>
                      Stage H · Learning Passport Summary ({mission.id})
                    </h3>
                    <div className="metric-strip">
                      <div className="metric-tile">
                        <span className="metric-label">Objective Tasks Passed</span>
                        <strong className="metric-value">
                          {mastery.passedObjectiveTasks} / {mastery.totalObjectiveTasks}
                        </strong>
                      </div>
                      <div className="metric-tile">
                        <span className="metric-label">Solved Independently</span>
                        <strong className="metric-value">
                          {mastery.independentMasteryTasks} / {mastery.totalObjectiveTasks}
                        </strong>
                      </div>
                      <div className="metric-tile">
                        <span className="metric-label">Solved With Assistance</span>
                        <strong className="metric-value">{mastery.assistedOnlyTasks}</strong>
                      </div>
                      <div className="metric-tile">
                        <span className="metric-label">Status</span>
                        <strong className="metric-value">{mastery.masteryLabel}</strong>
                      </div>
                    </div>
                  </section>
                )}
              </div>
            )}

            {/* Step Prev / Next Bar */}
            <div
              className="meta-row no-print"
              style={{ justifyContent: 'space-between', paddingTop: 4 }}
            >
              <button
                type="button"
                className="btn btn-secondary"
                disabled={currentStepIndex <= 0}
                onClick={() => {
                  const prevStep = STEPS[currentStepIndex - 1];
                  if (prevStep) setActiveStep(prevStep.id);
                }}
              >
                <ArrowLeft size={18} aria-hidden="true" />
                <span>Previous Step</span>
              </button>

              {currentStepIndex < STEPS.length - 1 ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    const nextStep = STEPS[currentStepIndex + 1];
                    if (nextStep) setActiveStep(nextStep.id);
                  }}
                >
                  <span>Next: {STEPS[currentStepIndex + 1]!.label}</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setShowReview(true)}
                >
                  <ClipboardList size={18} aria-hidden="true" />
                  <span>Review Complete Worksheet</span>
                </button>
              )}
            </div>
          </div>
        ))}

      {/* Mission Footer Navigation & Safe Reset */}
      <section className="card stack-sm no-print" aria-label="Mission navigation and reset">
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <div className="meta-row">
            <Link to={`/grade/${grade.grade}/unit/${unit.id}`} className="btn btn-secondary">
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Back to Unit {unit.id}</span>
            </Link>
            <Link to="/teacher" className="btn btn-secondary">
              <BookOpen size={18} aria-hidden="true" />
              <span>Teacher Card</span>
            </Link>
            <Link to="/portfolio" className="btn btn-secondary">
              <span>Skill Passport</span>
            </Link>
          </div>

          <div className="meta-row">
            {previousMissionId && (
              <Link to={`/mission/${previousMissionId}`} className="btn btn-secondary">
                <ArrowLeft size={18} aria-hidden="true" />
                <span>{previousMissionId}</span>
              </Link>
            )}
            {nextMissionId && (
              <Link to={`/mission/${nextMissionId}`} className="btn btn-primary">
                <span>Next Mission ({nextMissionId})</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>

        <div style={{ paddingTop: 10, borderTop: '1.5px solid var(--border-subtle)' }}>
          {!confirmReset ? (
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={16} aria-hidden="true" />
              <span>Reset Only This Mission</span>
            </button>
          ) : (
            <div className="banner banner-warn" role="alert">
              <span>
                Reset your saved draft for {mission.id} only? Your profile and other missions remain
                unchanged.
              </span>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => {
                  resetMissionDraft(config);
                  setConfirmReset(false);
                  setShowReview(false);
                }}
              >
                Confirm Mission Reset
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setConfirmReset(false)}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
