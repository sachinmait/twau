import { ArrowRight, BookOpen, Settings } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { curriculum, GRADE_WORLD_META } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';

export function HomePage() {
  const { envelope } = useProgress();
  const companion = COMPANIONS[envelope.preferences.companionId];
  const hasProgress = Object.values(envelope.progress).some(
    (progress) => progress.status !== 'not-started',
  );

  return (
    <div className="stack-lg">
      <section className="hero-panel" aria-labelledby="home-heading">
        <div className="stack-md">
          <div className="companion-bubble">
            <CompanionAvatar companionId={companion.id} expression="explaining" size={68} animated />
            <div>
              <h1 id="home-heading">Your next big idea starts here</h1>
              <p style={{ marginBottom: 0 }}>{companion.homeGreeting}</p>
            </div>
          </div>

          {hasProgress && envelope.lastVisitedRoute && (
            <Link to={envelope.lastVisitedRoute} className="btn btn-primary">
              <span>Continue learning</span>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          )}
        </div>
      </section>

      <section aria-labelledby="worlds-heading" className="stack-md">
        <div className="section-header">
          <div>
            <h2 id="worlds-heading" style={{ marginBottom: 4 }}>
              Choose a learning world
            </h2>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Explore ideas, test them and make something of your own.
            </p>
          </div>
        </div>

        <div className="worlds-grid">
          {curriculum.grades.map((gradeSpec) => {
            const meta = GRADE_WORLD_META[gradeSpec.grade];
            const gradeMissions = gradeSpec.units.flatMap((unit) => unit.missions);
            const completedCount = gradeMissions.filter((mission) => {
              const status = envelope.progress[mission.id]?.status;
              return (
                status === 'digital-complete' ||
                status === 'artifact-pending' ||
                status === 'reviewed'
              );
            }).length;

            return (
              <article
                key={gradeSpec.grade}
                className="world-card"
                data-grade={gradeSpec.grade}
                aria-labelledby={`grade-card-${gradeSpec.grade}`}
              >
                <div className="world-card-art">
                  <img src={meta.coverSrc} alt={meta.coverAlt} width={400} height={300} />
                </div>
                <div className="world-card-body">
                  <span className="pill pill-world">Grade {gradeSpec.grade}</span>
                  <h3 id={`grade-card-${gradeSpec.grade}`} style={{ marginBottom: 0 }}>
                    {gradeSpec.world}
                  </h3>
                  <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
                    {meta.tagline}
                  </p>
                  {completedCount > 0 && (
                    <p className="learning-progress">
                      {completedCount} {completedCount === 1 ? 'activity' : 'activities'} completed
                    </p>
                  )}
                  <div className="world-card-footer">
                    <Link to={`/grade/${gradeSpec.grade}`} className="btn btn-primary">
                      <span>Explore</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <nav className="meta-row" aria-label="More help">
        <Link to="/teacher" className="btn btn-secondary">
          <BookOpen size={18} aria-hidden="true" />
          <span>For teachers and parents</span>
        </Link>
        <Link to="/settings" className="btn btn-secondary">
          <Settings size={18} aria-hidden="true" />
          <span>Help and preferences</span>
        </Link>
      </nav>
    </div>
  );
}
