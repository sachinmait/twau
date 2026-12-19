import { ArrowRight, Award, CheckCircle2, Info, Printer, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { KidIcon } from '@/components/KidIcon';
import { recommendNextMission } from '@/features/adaptive/adaptiveEngine';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { curriculum, getMissionById, getMissionCount } from '@/features/curriculum/curriculum';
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

export function PortfolioPage() {
  const { envelope } = useProgress();
  const companion = COMPANIONS[envelope.preferences.companionId];
  const totalMissions = getMissionCount();
  const stamps = evaluateUnitStamps(envelope.progress);
  const earnedStamps = stamps.filter((s) => s.earned);

  const progressEntries = Object.values(envelope.progress);
  const completedCount = progressEntries.filter(
    (entry) =>
      entry.status === 'digital-complete' ||
      entry.status === 'artifact-pending' ||
      entry.status === 'reviewed',
  ).length;
  const independentMasteryCount = progressEntries.filter(
    (entry) =>
      (entry.status === 'digital-complete' ||
        entry.status === 'artifact-pending' ||
        entry.status === 'reviewed') &&
      !entry.assisted,
  ).length;
  const assistedCount = completedCount - independentMasteryCount;
  const totalStars = progressEntries.reduce((sum, entry) => sum + entry.stars, 0);
  const recommendation = recommendNextMission(envelope.progress);

  // Collect ALL saved artifacts across any task ID (q4, q5, etc.)
  const savedArtifacts = Object.entries(envelope.drafts)
    .map(([missionId, draft]) => {
      const found = Object.values(draft.answers).find(isArtifactAnswer);
      if (!found) return null;
      return {
        missionId,
        missionTitle: getMissionById(missionId)?.mission.title ?? missionId,
        artifact: found,
        reviewed: draft.teacherReviewed,
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <div className="stack-lg">
      <section className="card stack-md" aria-labelledby="portfolio-heading">
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <div className="meta-row">
            <span className="pill pill-world">
              <KidIcon name="award" size={15} />
              <span>Local Learning &amp; Skill Passport</span>
            </span>
            <span className="pill pill-ok">
              {independentMasteryCount} independent mastery
            </span>
            <span className="pill">
              {assistedCount} assisted · {completedCount} / {totalMissions} completed
            </span>
            <span className="pill pill-world">
              <Star size={14} aria-hidden="true" />
              <span>{totalStars} evidence stars</span>
            </span>
            <span className="pill pill-ok">
              <Award size={14} aria-hidden="true" />
              <span>{earnedStamps.length} / 16 unit stamps</span>
            </span>
          </div>

          <button type="button" className="btn btn-secondary no-print" onClick={() => window.print()}>
            <Printer size={18} aria-hidden="true" />
            <span>Print Passport (A4)</span>
          </button>
        </div>

        <div className="meta-row">
          <CompanionAvatar companionId={companion.id} expression="recognising" size={72} />
          <div>
            <h1 id="portfolio-heading" style={{ marginBottom: 4 }}>
              {envelope.guestMode ? 'Guest Explorer' : envelope.alias}&rsquo;s Learning Passport
            </h1>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Local ID: <code>{envelope.profileId}</code> · Preferred mentor: {companion.name} (
              {companion.mentorTitle})
            </p>
          </div>
        </div>

        {recommendation && (
          <div className="adaptive-mentor-strip no-print">
            <CompanionAvatar companionId="nila" expression="explaining" size={50} />
            <div style={{ flex: 1 }}>
              <strong>Nila · Recommended Next Step: {recommendation.missionId}</strong>
              <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                {recommendation.title}. {recommendation.reason} Revisiting any completed mission
                preserves your existing stars and stamps.
              </p>
            </div>
            <div className="meta-row">
              {envelope.lastVisitedRoute && (
                <Link to={envelope.lastVisitedRoute} className="btn btn-secondary">
                  Continue Learning
                </Link>
              )}
              <Link to={`/mission/${recommendation.missionId}`} className="btn btn-primary">
                <span>Open {recommendation.missionId}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        {/* Missions Recommended for Independent Revision (Solved With Assistance) */}
        {assistedCount > 0 && (
          <div className="sim-control-card stack-sm no-print">
            <strong>Recommended for Independent Revision ({assistedCount})</strong>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}>
              These missions were completed with hints. Revisit them whenever ready to practise
              independently without losing any earned stamps.
            </p>
            <div className="meta-row">
              {Object.entries(envelope.progress)
                .filter(
                  ([, entry]) =>
                    entry.assisted &&
                    (entry.status === 'digital-complete' ||
                      entry.status === 'artifact-pending' ||
                      entry.status === 'reviewed'),
                )
                .map(([mId]) => (
                  <Link key={mId} to={`/mission/${mId}`} className="btn btn-secondary">
                    Practise {mId} independently
                  </Link>
                ))}
            </div>
          </div>
        )}

        <div className="banner banner-info">
          <Info size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Stored in this browser only:</strong> Independent mastery is tracked separately
            from assisted completion. Progress and artifacts never leave your device.
          </div>
        </div>
      </section>

      {/* Saved Artifacts */}
      {savedArtifacts.length > 0 && (
        <section className="stack-md" aria-labelledby="artifacts-heading">
          <h2 id="artifacts-heading">Saved Mission Artifacts ({savedArtifacts.length})</h2>
          <div className="stack-md">
            {savedArtifacts.map(({ missionId, missionTitle, artifact, reviewed }) => (
              <article key={missionId} className="card stack-sm">
                <div className="meta-row">
                  <span className="pill pill-world">{missionId}</span>
                  <span className={`pill ${reviewed ? 'pill-ok' : 'pill-warn'}`}>
                    {reviewed ? 'Teacher Reviewed Locally' : 'Saved · Teacher Review Pending'}
                  </span>
                </div>
                <h3 style={{ marginBottom: 0 }}>
                  {artifact.title || `${missionTitle} Artifact`}
                </h3>
                <ol className="flowchart-nodes">
                  {artifact.steps.map((step, idx) => (
                    <li key={step.id} className="flowchart-node-wrap">
                      <div className="flowchart-node">
                        <span className="step-badge">{idx + 1}</span>
                        <p style={{ margin: '6px 0 0', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
                          {step.label}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="no-print">
                  <Link to={`/mission/${missionId}`} className="btn btn-secondary">
                    Edit Artifact in {missionId}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Skill Passport Stamps */}
      <section aria-labelledby="passport-units-heading" className="stack-md">
        <h2 id="passport-units-heading">Unit Skill Stamps (16 Canonical Units)</h2>
        <p style={{ color: 'var(--ink-secondary)' }}>
          Stamps are awarded through verified objective checks and saved artifacts. There are no
          streaks, timers or random rewards.
        </p>

        <div className="units-grid">
          {stamps.map(({ spec, completedMissions, totalMissions: unitTotal, earned }) => {
            const gradeSpec = curriculum.grades.find((g) => g.grade === spec.grade);
            const unitSpec = gradeSpec?.units.find((u) => u.id === spec.unitId);
            return (
              <article
                key={spec.unitId}
                className="card stack-sm"
                data-grade={spec.grade}
              >
                <div className="meta-row" style={{ justifyContent: 'space-between' }}>
                  <span className="pill pill-world">
                    Grade {spec.grade} · Unit {spec.unitId}
                  </span>
                  <span className={`pill ${earned ? 'pill-ok' : ''}`}>
                    {earned ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      <Award size={14} aria-hidden="true" />
                    )}
                    <span>
                      {earned
                        ? `Earned: ${spec.stampTitle}`
                        : `${completedMissions}/${unitTotal} missions`}
                    </span>
                  </span>
                </div>
                <h3 style={{ marginBottom: 0 }}>
                  {spec.stampTitle} — {unitSpec?.title}
                </h3>
                <p
                  style={{
                    marginBottom: 0,
                    fontSize: 'var(--text-sm)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <strong>Criteria:</strong> {spec.criteria}
                  <br />
                  <strong>Target artifact:</strong> {unitSpec?.artifact}
                </p>
                <div className="no-print">
                  <Link
                    to={`/grade/${spec.grade}/unit/${spec.unitId}`}
                    className="btn btn-secondary"
                  >
                    Open Unit {spec.unitId}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
