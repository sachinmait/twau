import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { KidIcon, type KidIconName } from '@/components/KidIcon';
import { getMissionLessonConfig } from '@/data/missions/registry';
import {
  getGrade,
  getUnit,
  parseGradeParam,
} from '@/features/curriculum/curriculum';
import type { EngineId, MissionStatus } from '@/features/curriculum/types';
import { useProgress } from '@/features/progress/ProgressContext';
import { NotFoundPage } from './NotFoundPage';

const ENGINE_ICONS: Record<EngineId, KidIconName> = {
  sequence: 'reader',
  grid: 'compass',
  'sort-pattern': 'seedling',
  tree: 'puzzle',
  ipo: 'lightbulb',
  blocks: 'puzzle',
  privacy: 'scale',
  traffic: 'compass',
  binary: 'puzzle',
  chart: 'flask',
  'rule-vs-example': 'lightbulb',
  classifier: 'flask',
  'media-check': 'reader',
  ecosystem: 'seedling',
  irrigation: 'seedling',
  'data-clean': 'flask',
  fairness: 'scale',
  'pixels-edges': 'puzzle',
  neural: 'flask',
  'text-predict': 'reader',
  'fact-check': 'reader',
  'prompt-ethics': 'lightbulb',
  ethics: 'scale',
  project: 'award',
};

function getLearnerStatus(status: MissionStatus): string {
  if (status === 'not-started') return 'Ready to begin';
  if (status === 'in-progress') return 'In progress';
  return 'Completed';
}

export function UnitHubPage() {
  const { grade: gradeParam, unitId } = useParams();
  const gradeNum = parseGradeParam(gradeParam);
  const unit = gradeNum ? getUnit(gradeNum, unitId) : null;
  const { envelope } = useProgress();

  if (!gradeNum || !unit) {
    return <NotFoundPage title="Learning journey not found" />;
  }

  const gradeSpec = getGrade(gradeNum);

  return (
    <div className="stack-lg">
      <nav className="breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Explore</Link>
        <span aria-hidden="true">/</span>
        <Link to={`/grade/${gradeSpec.grade}`}>Grade {gradeSpec.grade}</Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{unit.title}</span>
      </nav>

      <section className="hero-panel" aria-labelledby="unit-hub-heading">
        <h1 id="unit-hub-heading">{unit.title}</h1>
        <p style={{ marginBottom: 0 }}>{unit.objective}</p>
        <Link to="/teacher" className="btn btn-secondary">
          Teaching and family guide
        </Link>
      </section>

      <section aria-labelledby="activities-heading" className="stack-md">
        <div className="section-header">
          <div>
            <h2 id="activities-heading" style={{ marginBottom: 4 }}>
              Choose an activity
            </h2>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Try each activity in order, or revisit one you have already explored.
            </p>
          </div>
          <Link to={`/grade/${gradeSpec.grade}`} className="btn btn-secondary">
            <ArrowLeft size={18} aria-hidden="true" />
            <span>All Grade {gradeSpec.grade} topics</span>
          </Link>
        </div>

        <div className="missions-list">
          {unit.missions.map((mission) => {
            const isPlayable = Boolean(getMissionLessonConfig(mission.id));
            const status: MissionStatus = envelope.progress[mission.id]?.status ?? 'not-started';
            const complete = status === 'digital-complete' || status === 'artifact-pending' || status === 'reviewed';
            const lesson = getMissionLessonConfig(mission.id);

            return (
              <article
                key={mission.id}
                className="activity-card"
                aria-labelledby={`mission-${mission.id}`}
              >
                <div className="activity-card-icon" aria-hidden="true">
                  <KidIcon name={ENGINE_ICONS[mission.engine]} size={28} />
                </div>
                <div className="activity-card-content">
                  <div className="meta-row">
                    <span className="pill pill-world">
                      {complete ? <CheckCircle2 size={14} aria-hidden="true" /> : null}
                      {getLearnerStatus(status)}
                    </span>
                  </div>
                  <h3 id={`mission-${mission.id}`} style={{ marginBottom: 0 }}>
                    {mission.title}
                  </h3>
                  {lesson?.scenario && (
                    <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
                      {lesson.scenario}
                    </p>
                  )}
                  <Link to={`/mission/${mission.id}`} className="btn btn-primary">
                    <span>
                      {!isPlayable
                        ? 'Open activity'
                        : complete
                          ? 'Replay'
                          : status === 'in-progress'
                            ? 'Continue'
                            : 'Start'}
                    </span>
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
