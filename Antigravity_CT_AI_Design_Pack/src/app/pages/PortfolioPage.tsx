import { ArrowRight, Award, CheckCircle2, Info, Printer } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KidIcon } from '@/components/KidIcon';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { getMissionById, getAllMissions } from '@/features/curriculum/curriculum';
import type { GradeNumber } from '@/features/curriculum/types';
import { useProgress } from '@/features/progress/ProgressContext';
import { evaluateUnitStamps } from '@/features/progress/stamps';
import type { ArtifactAnswer } from '@/features/progress/storage';

function isArtifactAnswer(val: unknown): val is ArtifactAnswer {
  return (
    Boolean(val) &&
    typeof val === 'object' &&
    Array.isArray((val as ArtifactAnswer).steps) &&
    (val as ArtifactAnswer).steps.length > 0
  );
}

function isComplete(status: string | undefined): boolean {
  return status === 'digital-complete' || status === 'artifact-pending' || status === 'reviewed';
}

export function PortfolioPage() {
  const { envelope } = useProgress();
  const companion = COMPANIONS[envelope.preferences.companionId];
  const routeMissionId = envelope.lastVisitedRoute?.match(/\/mission\/([^/?#]+)/)?.[1];
  const [selectedGrade, setSelectedGrade] = useState<GradeNumber>(
    getMissionById(routeMissionId)?.grade.grade ?? 3,
  );
  const gradeMissions = getAllMissions().filter((ctx) => ctx.grade.grade === selectedGrade);
  const stamps = evaluateUnitStamps(envelope.progress).filter(
    (stamp) => stamp.spec.grade === selectedGrade,
  );
  const completedMissions = gradeMissions.filter((ctx) =>
    isComplete(envelope.progress[ctx.mission.id]?.status),
  );
  const earnedStamps = stamps.filter((stamp) => stamp.earned);
  const recommendation =
    gradeMissions.find((ctx) => !isComplete(envelope.progress[ctx.mission.id]?.status)) ??
    gradeMissions[0];
  const savedProjects = Object.entries(envelope.drafts)
    .map(([missionId, draft]) => {
      const mission = getMissionById(missionId);
      if (mission?.grade.grade !== selectedGrade) return null;
      const artifact = Object.values(draft.answers).find(isArtifactAnswer);
      if (!artifact) return null;
      return {
        missionId,
        title: artifact.title || mission.mission.title,
        steps: artifact.steps,
        reviewed: draft.teacherReviewed,
      };
    })
    .filter((project): project is NonNullable<typeof project> => project !== null);
  const recentActivities = [...completedMissions]
    .sort((a, b) =>
      (envelope.progress[b.mission.id]?.updatedAt ?? '').localeCompare(
        envelope.progress[a.mission.id]?.updatedAt ?? '',
      ),
    )
    .slice(0, 3);

  return (
    <div className="stack-lg">
      <section className="hero-panel stack-md" aria-labelledby="passport-heading">
        <div className="meta-row">
          <CompanionAvatar companionId={companion.id} expression="recognising" size={64} />
          <div>
            <h1 id="passport-heading" style={{ marginBottom: 4 }}>
              {envelope.guestMode ? 'My' : `${envelope.alias}’s`} Learning Passport
            </h1>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              The ideas you have explored and the things you have made.
            </p>
          </div>
        </div>

        <div className="meta-row" role="group" aria-label="Choose a grade">
          {([3, 4, 5, 6] as GradeNumber[]).map((grade) => (
            <button
              key={grade}
              type="button"
              className="segmented-btn"
              aria-pressed={selectedGrade === grade}
              onClick={() => setSelectedGrade(grade)}
            >
              Grade {grade}
            </button>
          ))}
        </div>

        <div className="metric-strip">
          <div className="metric-tile">
            <span className="metric-label">Activities completed</span>
            <strong className="metric-value">{completedMissions.length}</strong>
          </div>
          <div className="metric-tile">
            <span className="metric-label">Skills learned</span>
            <strong className="metric-value">{earnedStamps.length}</strong>
          </div>
          <div className="metric-tile">
            <span className="metric-label">Projects saved</span>
            <strong className="metric-value">{savedProjects.length}</strong>
          </div>
        </div>

        {recommendation && (
          <div className="adaptive-mentor-strip">
            <CompanionAvatar companionId="nila" expression="explaining" size={48} />
            <div style={{ flex: 1 }}>
              <strong>Your next activity</strong>
              <p style={{ marginBottom: 0 }}>{recommendation.mission.title}</p>
            </div>
            <Link to={`/mission/${recommendation.mission.id}`} className="btn btn-primary">
              <span>Continue learning</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="banner banner-info">
          <Info size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <span>Your learning is saved on this device. It is not shared with anyone.</span>
        </div>
        <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}>
          <Printer size={18} aria-hidden="true" />
          <span>Print my passport</span>
        </button>
      </section>

      <section className="stack-md" aria-labelledby="skills-heading">
        <h2 id="skills-heading">Skills I have learned</h2>
        {earnedStamps.length === 0 ? (
          <div className="empty-state">
            <Award size={28} aria-hidden="true" />
            <p>Complete your first activity in Grade {selectedGrade} to earn a skill stamp.</p>
            <Link to={`/grade/${selectedGrade}`} className="btn btn-primary">
              Explore Grade {selectedGrade}
            </Link>
          </div>
        ) : (
          <div className="units-grid">
            {stamps.map(({ spec, earned, completedMissions: unitProgress, totalMissions }) => {
              const unit = gradeMissions.find((ctx) => ctx.unit.id === spec.unitId)?.unit;
              return (
                <article key={spec.unitId} className="card stack-sm" data-grade={spec.grade}>
                  <div className="meta-row">
                    <span className="pill pill-world">
                      {earned ? <CheckCircle2 size={14} aria-hidden="true" /> : <Award size={14} aria-hidden="true" />}
                      {earned ? 'Skill stamp earned' : `${unitProgress} of ${totalMissions} activities`}
                    </span>
                  </div>
                  <h3 style={{ marginBottom: 0 }}>{spec.stampTitle}</h3>
                  <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>{spec.criteria}</p>
                  {unit && (
                    <Link to={`/grade/${selectedGrade}/unit/${unit.id}`} className="btn btn-secondary">
                      Revisit {unit.title}
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="stack-md" aria-labelledby="projects-heading">
        <h2 id="projects-heading">My projects</h2>
        {savedProjects.length === 0 ? (
          <div className="empty-state">
            <KidIcon name="reader" size={28} />
            <p>Your saved projects will appear here as you create them.</p>
          </div>
        ) : (
          <div className="units-grid">
            {savedProjects.map((project) => (
              <article key={project.missionId} className="card stack-sm">
                <div className="meta-row">
                  <span className={`pill ${project.reviewed ? 'pill-ok' : ''}`}>
                    {project.reviewed ? 'Reviewed together' : 'Saved on this device'}
                  </span>
                </div>
                <h3 style={{ marginBottom: 0 }}>{project.title}</h3>
                <ol className="flowchart-nodes">
                  {project.steps.map((step, index) => (
                    <li key={step.id} className="flowchart-node-wrap">
                      <div className="flowchart-node">
                        <span className="step-badge">{index + 1}</span>
                        <p style={{ margin: '6px 0 0', fontWeight: 700 }}>{step.label}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <Link to={`/mission/${project.missionId}`} className="btn btn-secondary">
                  Open my project
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="stack-md" aria-labelledby="recent-heading">
        <h2 id="recent-heading">Recent activities</h2>
        {recentActivities.length === 0 ? (
          <div className="empty-state">
            <p>Start an activity to see it in your learning history.</p>
          </div>
        ) : (
          <div className="missions-list">
            {recentActivities.map(({ mission }) => (
              <article key={mission.id} className="card activity-card">
                <h3 style={{ marginBottom: 0 }}>{mission.title}</h3>
                <Link to={`/mission/${mission.id}`} className="btn btn-secondary">
                  Replay
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
