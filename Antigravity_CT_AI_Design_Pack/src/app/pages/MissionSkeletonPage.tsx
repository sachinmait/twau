import { ArrowLeft, ArrowRight, BookOpen, Calendar, Clock, Info, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import {
  ENGINE_LABELS,
  formatMinutes,
  getMissionById,
} from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

const MISSION_STEPS = ['Connect', 'Offline', 'Play', 'Challenge', 'Reflect', 'Artifact'] as const;

export function MissionSkeletonPage() {
  const { missionId } = useParams();
  const ctx = getMissionById(missionId);
  const { envelope } = useProgress();

  if (!ctx) {
    return (
      <NotFoundPage
        title="Mission ID not found"
        message="This mission identifier does not match any of the 59 canonical CT Quest missions."
      />
    );
  }

  const { grade, unit, mission, previousMissionId, nextMissionId } = ctx;
  const companion = COMPANIONS[envelope.preferences.companionId];
  const targetPhase =
    unit.id === '3.1'
      ? 'Phase 2 (Vertical Slice)'
      : grade.grade <= 4
        ? 'Phase 3 (Grades 3–4 Coverage)'
        : grade.grade === 5
          ? 'Phase 4 (Grade 5 Data & Local ML)'
          : 'Phase 5 (Grade 6 AI Systems & Capstone)';

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Quest Trail</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/grade/${grade.grade}`}>Grade {grade.grade}</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/grade/${grade.grade}/unit/${unit.id}`}>Unit {unit.id}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{mission.id}</span>
      </nav>

      {/* Mission Header */}
      <section className="card stack-sm" aria-labelledby="mission-heading">
        <div className="meta-row">
          <span className="pill pill-world">{mission.id}</span>
          <span className="pill">
            <Calendar size={14} aria-hidden="true" />
            <span>
              Weeks {mission.weeks[0]}
              {mission.weeks[1] !== mission.weeks[0] ? `–${mission.weeks[1]}` : ''}
            </span>
          </span>
          <span className="pill">
            <Wrench size={14} aria-hidden="true" />
            <span>Engine: {ENGINE_LABELS[mission.engine]}</span>
          </span>
          <span className="pill">
            <Clock size={14} aria-hidden="true" />
            <span>
              Suggested: {formatMinutes(mission.pluggedMinutes)} digital ·{' '}
              {formatMinutes(mission.unpluggedMinutes)} offline
            </span>
          </span>
        </div>

        <h1 id="mission-heading">{mission.title}</h1>
        <p style={{ marginBottom: 0 }}>{mission.objective}</p>

        {/* Step Rail Preview */}
        <ol className="step-rail" aria-label="Mission learning journey steps">
          {MISSION_STEPS.map((step, index) => (
            <li
              key={step}
              className={`step-chip ${index === 0 ? 'step-chip-active' : ''}`}
              aria-current={index === 0 ? 'step' : undefined}
            >
              <span>
                {index + 1}. {step}
              </span>
            </li>
          ))}
        </ol>

        {/* Honest Phase 1 Status Notice (no fake interactive controls) */}
        <div className="banner banner-info" role="status">
          <Info size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Phase 1 Mission Blueprint (Interactive Engine Coming Soon):</strong> This route
            skeleton displays the verified canonical curriculum specification for{' '}
            <code>{mission.id}</code>. The playable <strong>{ENGINE_LABELS[mission.engine]}</strong>{' '}
            workbench and interactive in-app worksheet are scheduled for{' '}
            <strong>{targetPhase}</strong>.
          </div>
        </div>
      </section>

      {/* Companion Authored Tip */}
      <section className="companion-bubble" aria-label="Companion field tip">
        <CompanionAvatar companionId={companion.id} size={64} />
        <div>
          <strong>{companion.name}&rsquo;s field tip</strong>
          <p style={{ marginBottom: 0 }}>{companion.missionTip}</p>
        </div>
      </section>

      {/* Canonical Specification Details */}
      <section className="units-grid" aria-label="Mission learning components">
        <article className="card stack-sm">
          <h2 style={{ fontSize: '1.2rem' }}>Planned Digital Activity</h2>
          <p style={{ marginBottom: 0 }}>{mission.digitalActivity}</p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            <strong>Engine registry key:</strong> <code>{mission.engine}</code>
          </p>
        </article>

        <article className="card stack-sm">
          <h2 style={{ fontSize: '1.2rem' }}>Hands-On Offline Facilitation</h2>
          <p style={{ marginBottom: 0 }}>{mission.offlineTask}</p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Offline classroom hours remain away from the screen; the app will provide an optional
            recording sheet and printable guide.
          </p>
        </article>

        <article className="card stack-sm">
          <h2 style={{ fontSize: '1.2rem' }}>Interactive In-App Worksheet</h2>
          <p style={{ marginBottom: 0 }}>{mission.interactiveWorksheet}</p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Completable, editable, and resumable inside the app without PDF downloads; A4 print
            optional.
          </p>
        </article>

        <article className="card stack-sm">
          <h2 style={{ fontSize: '1.2rem' }}>Evidence &amp; Review Mode</h2>
          <p style={{ marginBottom: 0 }}>
            <strong>Evidence:</strong> {mission.evidence}
          </p>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            <strong>Subject link:</strong> {unit.integration}
            <br />
            <strong>Core teacher review required:</strong>{' '}
            {mission.teacherReviewRequired ? 'Yes (human review required)' : 'Objective checks + optional artifact review'}
          </p>
        </article>
      </section>

      {/* Navigation Footer */}
      <nav className="meta-row" aria-label="Mission navigation" style={{ justifyContent: 'space-between' }}>
        <div className="meta-row">
          <Link to={`/grade/${grade.grade}/unit/${unit.id}`} className="btn btn-secondary">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>Back to Unit {unit.id}</span>
          </Link>
          <Link to="/teacher" className="btn btn-secondary">
            <BookOpen size={18} aria-hidden="true" />
            <span>Teacher Guide</span>
          </Link>
        </div>

        <div className="meta-row">
          {previousMissionId && (
            <Link to={`/mission/${previousMissionId}`} className="btn btn-secondary">
              <ArrowLeft size={18} aria-hidden="true" />
              <span>Previous ({previousMissionId})</span>
            </Link>
          )}
          {nextMissionId && (
            <Link to={`/mission/${nextMissionId}`} className="btn btn-primary">
              <span>Next ({nextMissionId})</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
        </div>
      </nav>
    </div>
  );
}
