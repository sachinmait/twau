import { ArrowRight, Calendar, Clock, Layers, MapPin } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getMissionLessonConfig } from '@/data/missions/registry';
import {
  formatMinutes,
  getGrade,
  GRADE_WORLD_META,
  parseGradeParam,
} from '@/features/curriculum/curriculum';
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
  const pluggedHours = gradeSpec.annualHours * gradeSpec.pluggedRatio;
  const unpluggedHours = gradeSpec.annualHours - pluggedHours;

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
            <span className="pill">{gradeSpec.weeks} Teaching Weeks</span>
          </div>
          <h1 id="grade-hub-heading">{gradeSpec.world}</h1>
          <p>{meta.tagline}</p>
          <div className="meta-row">
            <span className="pill">
              <Clock size={15} aria-hidden="true" />
              <span>
                {gradeSpec.annualHours}h annual · {unpluggedHours}h unplugged / {pluggedHours}h
                digital
              </span>
            </span>
          </div>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 0 }}>
            Progress and companion preferences are stored locally in this browser only. Suggested
            digital minutes are classroom planning budgets, not strict timers.
          </p>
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
              World landmarks (Units {gradeSpec.grade}.1–{gradeSpec.grade}.4)
            </h2>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Filter by academic term or browse all four units in sequence.
            </p>
          </div>

          <div className="segmented-bar" role="group" aria-label="Filter units by term">
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={termFilter === 'all'}
              onClick={() => setTermFilter('all')}
            >
              All Terms (W1–32)
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={termFilter === 1}
              onClick={() => setTermFilter(1)}
            >
              Term 1 (W1–16)
            </button>
            <button
              type="button"
              className="segmented-btn"
              aria-pressed={termFilter === 2}
              onClick={() => setTermFilter(2)}
            >
              Term 2 (W17–32)
            </button>
          </div>
        </div>

        <div className="units-grid">
          {visibleUnits.map((unit) => {
            const unitIndex = Number(unit.id.split('.')[1]) - 1;
            const landmarkName = meta.landmarks[unitIndex] ?? `Landmark ${unit.id}`;
            const playableCount = unit.missions.filter((m) =>
              Boolean(getMissionLessonConfig(m.id)),
            ).length;
            const completedCount = unit.missions.filter((m) => {
              const st = envelope.progress[m.id]?.status;
              return st === 'digital-complete' || st === 'artifact-pending' || st === 'reviewed';
            }).length;

            return (
              <article
                key={unit.id}
                className="card card-interactive stack-sm"
                aria-labelledby={`unit-title-${unit.id}`}
              >
                <div className="meta-row">
                  <span className="pill pill-world">Unit {unit.id}</span>
                  <span className="pill">Term {unit.term}</span>
                  <span className="pill">
                    <Calendar size={14} aria-hidden="true" />
                    <span>
                      Weeks {unit.weeks[0]}–{unit.weeks[1]}
                    </span>
                  </span>
                  {playableCount > 0 && (
                    <span className="pill pill-ok">
                      Playable ({completedCount}/{unit.missions.length} done)
                    </span>
                  )}
                </div>

                <div
                  className="meta-row"
                  style={{ fontSize: 'var(--text-xs)', color: 'var(--world-dark)', fontWeight: 700 }}
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>{landmarkName}</span>
                </div>

                <h3 id={`unit-title-${unit.id}`} style={{ marginBottom: 0 }}>
                  {unit.title}
                </h3>
                <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>{unit.objective}</p>

                <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                  <strong>Subject link:</strong> {unit.integration}
                  <br />
                  <strong>Unit artifact:</strong> {unit.artifact}
                </div>

                <div className="meta-row" style={{ fontSize: 'var(--text-xs)' }}>
                  <span className="pill">
                    <Layers size={14} aria-hidden="true" />
                    <span>{unit.missions.length} missions</span>
                  </span>
                  <span className="pill">
                    <Clock size={14} aria-hidden="true" />
                    <span>
                      {unit.hours}h ({formatMinutes(unit.unpluggedMinutes)} offline ·{' '}
                      {formatMinutes(unit.pluggedMinutes)} digital)
                    </span>
                  </span>
                </div>

                <div style={{ paddingTop: 8 }}>
                  <Link
                    to={`/grade/${gradeSpec.grade}/unit/${unit.id}`}
                    className="btn btn-primary"
                  >
                    <span>Explore Unit {unit.id}</span>
                    <ArrowRight size={18} aria-hidden="true" />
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
