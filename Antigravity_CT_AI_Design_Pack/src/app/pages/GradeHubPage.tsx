import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getGrade, GRADE_WORLD_META, parseGradeParam } from '@/features/curriculum/curriculum';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

type TermFilter = 'all' | 1 | 2;

export function GradeHubPage() {
  const { grade: gradeParam } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const [termFilter, setTermFilter] = useState<TermFilter>('all');
  const { envelope } = useProgress();

  if (!gradeNum) {
    return <NotFoundPage title="Unknown grade world" />;
  }

  const gradeSpec = getGrade(gradeNum);
  const meta = GRADE_WORLD_META[gradeNum];
  const visibleUnits =
    termFilter === 'all'
      ? gradeSpec.units
      : gradeSpec.units.filter((u) => u.term === termFilter);
  return (
    <div className="stack-lg">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Quest Trail</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Grade {gradeSpec.grade}</span>
      </nav>

      {/* World Hero */}
      <section className="hero-panel" aria-labelledby="grade-hub-heading">
        <div className="stack-sm">
          <div className="meta-row">
            <span className="pill pill-world">Grade {gradeSpec.grade} World</span>
            <span className="pill">{meta.ageBand}</span>
          </div>
          <h1 id="grade-hub-heading">{gradeSpec.world}</h1>
          <p>{meta.tagline}</p>
        </div>
        <div className="world-card-art" style={{ borderRadius: 16, border: '2px solid var(--world-border)' }}>
          <img src={meta.coverSrc} alt={meta.coverAlt} width={400} height={300} />
        </div>
      </section>

      {/* Term Toggle */}
      <section aria-labelledby="units-heading" className="stack-md">
        <div className="section-header">
          <div>
            <h2 id="units-heading" style={{ marginBottom: 4 }}>
              Learning journeys
            </h2>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Choose a topic to begin.
            </p>
          </div>

          <div className="segmented-bar" role="group" aria-label="Filter units by term">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={termFilter === 'all'}
              onClick={() => setTermFilter('all')}
            >
              All topics
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={termFilter === 1}
              onClick={() => setTermFilter(1)}
            >
              First set
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={termFilter === 2}
              onClick={() => setTermFilter(2)}
            >
              More topics
            </button>
          </div>
        </div>

        <div className="units-grid">
          {visibleUnits.map((unit) => {
            const completedCount = unit.missions.filter((m) => {
              const st = envelope.progress[m.id]?.status;
              return st === 'digital-complete' || st === 'artifact-pending' || st === 'reviewed';
            }).length;

            return (
              <article key={unit.id} className="card card-interactive stack-sm" aria-labelledby={`unit-title-${unit.id}`}>
                <h3 id={`unit-title-${unit.id}`} style={{ marginBottom: 0 }}>{unit.title}</h3>
                <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>{unit.objective}</p>
                {completedCount > 0 && (
                  <p className="learning-progress">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    {completedCount} of {unit.missions.length} activities completed
                  </p>
                )}
                <Link
                  to={`/grade/${gradeSpec.grade}/unit/${unit.id}`}
                  className="btn btn-primary"
                >
                  <span>Start this journey</span>
                  <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
