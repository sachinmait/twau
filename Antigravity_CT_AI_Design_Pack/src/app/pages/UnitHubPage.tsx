import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, Clock, Star, Wrench } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { getMissionLessonConfig } from '@/data/missions/registry';
import {
  ENGINE_LABELS,
  formatMinutes,
  getGrade,
  getUnit,
  parseGradeParam,
} from '@/features/curriculum/curriculum';
import type { MissionStatus } from '@/features/curriculum/types';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

const STATUS_LABELS: Record<MissionStatus, string> = {
  'not-started': 'Not started',
  'in-progress': 'In progress',
  'digital-complete': 'Digital complete',
  'artifact-pending': 'Artifact pending review',
  reviewed: 'Reviewed',
};

export function UnitHubPage() {
  const { grade: gradeParam, unitId } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const unit = gradeNum ? getUnit(gradeNum, unitId) : null;
  const { envelope } = useProgress();

  if (!gradeNum || !unit) {
    return <NotFoundPage title="Unit not found" />;
  }

  const gradeSpec = getGrade(gradeNum);

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Quest Trail</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/grade/${gradeSpec.grade}`}>Grade {gradeSpec.grade}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">Unit {unit.id}</span>
      </nav>

      <section className="card stack-sm" aria-labelledby="unit-hub-heading">
        <div className="meta-row">
          <span className="pill pill-world">
            Grade {gradeSpec.grade} · Unit {unit.id}
          </span>
          <span className="pill">Term {unit.term}</span>
          <span className="pill">
            <Calendar size={14} aria-hidden="true" />
            <span>
              Weeks {unit.weeks[0]}–{unit.weeks[1]}
            </span>
          </span>
          <span className="pill">
            <Clock size={14} aria-hidden="true" />
            <span>
              {unit.hours}h total ({formatMinutes(unit.unpluggedMinutes)} offline ·{' '}
              {formatMinutes(unit.pluggedMinutes)} digital)
            </span>
          </span>
        </div>

        <h1 id="unit-hub-heading">{unit.title}</h1>
        <p style={{ marginBottom: 0 }}>{unit.objective}</p>

        <div className="banner" style={{ marginTop: 8 }}>
          <div>
            <strong>Subject integration:</strong> {unit.integration}
            <br />
            <strong>Unit assessment artifact:</strong> {unit.artifact}
          </div>
        </div>
      </section>

      <section aria-labelledby="missions-heading" className="stack-md">
        <div className="section-header">
          <div>
            <h2 id="missions-heading" style={{ marginBottom: 4 }}>
              Chronological mission blocks ({unit.missions.length})
            </h2>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Each mission combines hands-on offline exploration with a focused browser activity and
              in-app interactive worksheet.
            </p>
          </div>
          <Link to={`/grade/${gradeSpec.grade}`} className="btn btn-secondary">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>All Grade {gradeSpec.grade} Units</span>
          </Link>
        </div>

        <div className="missions-list">
          {unit.missions.map((mission) => {
            const isPlayable = Boolean(getMissionLessonConfig(mission.id));
            const prog = envelope.progress[mission.id];
            const status: MissionStatus = prog?.status ?? 'not-started';
            const stars = prog?.stars ?? 0;

            return (
              <article
                key={mission.id}
                className="card card-interactive stack-sm"
                aria-labelledby={`mission-${mission.id}`}
              >
                <div className="meta-row">
                  <span className="pill pill-world">{mission.id}</span>
                  <span className="pill">
                    Weeks {mission.weeks[0]}
                    {mission.weeks[1] !== mission.weeks[0] ? `–${mission.weeks[1]}` : ''}
                  </span>
                  <span className="pill">
                    <Wrench size={14} aria-hidden="true" />
                    <span>{ENGINE_LABELS[mission.engine]}</span>
                  </span>
                  <span className="pill">
                    <Clock size={14} aria-hidden="true" />
                    <span>
                      {formatMinutes(mission.pluggedMinutes)} digital ·{' '}
                      {formatMinutes(mission.unpluggedMinutes)} offline
                    </span>
                  </span>
                  {isPlayable ? (
                    <span
                      className={`pill ${
                        status === 'reviewed' ||
                        status === 'artifact-pending' ||
                        status === 'digital-complete'
                          ? 'pill-ok'
                          : 'pill-world'
                      }`}
                    >
                      <Star size={14} aria-hidden="true" />
                      <span>
                        {STATUS_LABELS[status]} ({stars}/3 ★)
                      </span>
                    </span>
                  ) : (
                    <span className="pill">Blueprint (Coming Soon)</span>
                  )}
                  {mission.teacherReviewRequired && (
                    <span className="pill pill-warn">
                      <CheckCircle2 size={14} aria-hidden="true" />
                      <span>Teacher review required</span>
                    </span>
                  )}
                </div>

                <h3 id={`mission-${mission.id}`} style={{ marginBottom: 0 }}>
                  {mission.title}
                </h3>

                <div
                  className="stack-sm"
                  style={{ fontSize: 'var(--text-sm)', color: 'var(--ink-secondary)' }}
                >
                  <p style={{ marginBottom: 0 }}>
                    <strong>Browser activity:</strong> {mission.digitalActivity}
                  </p>
                  <p style={{ marginBottom: 0 }}>
                    <strong>Offline hands-on task:</strong> {mission.offlineTask}
                  </p>
                  <p style={{ marginBottom: 0 }}>
                    <strong>In-app worksheet &amp; evidence:</strong> {mission.interactiveWorksheet}
                  </p>
                </div>

                <div className="meta-row" style={{ paddingTop: 6 }}>
                  <Link to={`/mission/${mission.id}`} className="btn btn-primary">
                    <span>
                      {isPlayable
                        ? status === 'not-started'
                          ? `Play Mission ${mission.id}`
                          : `Resume Mission ${mission.id}`
                        : `Open Mission ${mission.id}`}
                    </span>
                    <ArrowRight size={18} aria-hidden="true" />
                  </Link>
                  {isPlayable && <span className="pill pill-ok">Interactive Worksheet Ready</span>}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
