import { BookOpen, CheckCircle2, Clock, Printer, ShieldAlert } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getMissionLessonConfig } from '@/data/missions/registry';
import {
  curriculum,
  ENGINE_LABELS,
  formatMinutes,
  getAllMissions,
} from '@/features/curriculum/curriculum';
import type { GradeNumber } from '@/features/curriculum/types';
import { useProgress } from '@/features/progress/ProgressContext';

export function TeacherPage() {
  const [selectedGrade, setSelectedGrade] = useState<'all' | GradeNumber>('all');
  const [selectedUnit, setSelectedUnit] = useState<string>('all');
  const { envelope, setTeacherReviewed } = useProgress();

  const allMissions = getAllMissions();
  const availableUnits =
    selectedGrade === 'all'
      ? curriculum.grades.flatMap((g) => g.units)
      : (curriculum.grades.find((g) => g.grade === selectedGrade)?.units ?? []);

  const filtered = allMissions.filter((ctx) => {
    if (selectedGrade !== 'all' && ctx.grade.grade !== selectedGrade) return false;
    if (selectedUnit !== 'all' && ctx.unit.id !== selectedUnit) return false;
    return true;
  });

  const progressEntries = Object.values(envelope.progress);
  const completedCount = progressEntries.filter(
    (p) =>
      p.status === 'digital-complete' ||
      p.status === 'artifact-pending' ||
      p.status === 'reviewed',
  ).length;
  const independentCount = progressEntries.filter(
    (p) =>
      (p.status === 'digital-complete' ||
        p.status === 'artifact-pending' ||
        p.status === 'reviewed') &&
      !p.assisted,
  ).length;
  const pendingReviewCount = progressEntries.filter(
    (p) => p.status === 'artifact-pending',
  ).length;
  const reviewedCount = progressEntries.filter((p) => p.status === 'reviewed').length;

  const handleGradeChange = (next: 'all' | GradeNumber) => {
    setSelectedGrade(next);
    setSelectedUnit('all');
  };

  return (
    <div className="stack-lg">
      <section className="card stack-md" aria-labelledby="teacher-heading">
        <div className="meta-row">
          <span className="pill pill-world">
            <BookOpen size={15} aria-hidden="true" />
            <span>Teacher &amp; Parent Support Guide</span>
          </span>
          <span className="pill pill-ok">All 59 / 59 Facilitation Cards Complete</span>
        </div>

        <h1 id="teacher-heading">Teacher &amp; Parent Facilitation Guide</h1>
        <p style={{ marginBottom: 0 }}>
          CT Quest is designed for self-paced student learning. Use this supplementary guide to
          review local progress on this browser, facilitate hands-on offline activities, consult
          answer keys and misconceptions, and review open-ended artifacts or real-world capstone
          provenance.
        </p>

        <div className="banner banner-warn">
          <ShieldAlert size={20} aria-hidden="true" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <strong>Local-only supplementary tool:</strong> Teacher Guide is an open browser view
            for facilitators and parents. It does not provide password authentication, centralised
            monitoring or an institutional gradebook. Never enter personal student names, emails or
            roll numbers.
          </div>
        </div>

        {/* Local Learner Progress Summary */}
        <div className="stack-sm">
          <h2 style={{ fontSize: '1.1rem', marginBottom: 0 }}>
            Local Progress on This Browser ({envelope.guestMode ? 'Guest Explorer' : envelope.alias})
          </h2>
          <div className="metric-strip">
            <div className="metric-tile">
              <span className="metric-label">Missions Completed</span>
              <strong className="metric-value">{completedCount} / 59</strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Independent Mastery</span>
              <strong className="metric-value">
                {independentCount} {independentCount === 1 ? 'mission' : 'missions'}
              </strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Artifacts Pending Local Review</span>
              <strong className="metric-value">{pendingReviewCount}</strong>
            </div>
            <div className="metric-tile">
              <span className="metric-label">Marked Reviewed Locally</span>
              <strong className="metric-value">{reviewedCount}</strong>
            </div>
          </div>
        </div>

        {/* Grade-Wise Curriculum Overview */}
        <details className="sim-control-card">
          <summary style={{ cursor: 'pointer', fontWeight: 700 }}>
            Curriculum Overview &amp; Grade-Wise Objectives (Grades 3–6)
          </summary>
          <div className="stack-sm" style={{ paddingTop: 10 }}>
            {curriculum.grades.map((g) => (
              <div key={g.grade} style={{ fontSize: 'var(--text-sm)' }}>
                <strong>
                  Grade {g.grade} ({g.world}):
                </strong>{' '}
                {g.annualHours}h annual ({Math.round((1 - g.pluggedRatio) * 100)}% offline /{' '}
                {Math.round(g.pluggedRatio * 100)}% digital) across {g.units.length} units —{' '}
                {g.units.map((u) => `${u.id} ${u.title}`).join('; ')}.
              </div>
            ))}
          </div>
        </details>

        <div className="meta-row no-print" style={{ paddingTop: 4 }}>
          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="teacher-grade-filter" className="form-label">
              Filter by grade
            </label>
            <select
              id="teacher-grade-filter"
              className="select-input"
              value={String(selectedGrade)}
              onChange={(e) => {
                const val = e.target.value;
                handleGradeChange(val === 'all' ? 'all' : (Number(val) as GradeNumber));
              }}
            >
              <option value="all">All Grades (3–6)</option>
              {curriculum.grades.map((g) => (
                <option key={g.grade} value={g.grade}>
                  Grade {g.grade} — {g.world}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field" style={{ marginBottom: 0 }}>
            <label htmlFor="teacher-unit-filter" className="form-label">
              Filter by unit
            </label>
            <select
              id="teacher-unit-filter"
              className="select-input"
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
            >
              <option value="all">All Units ({availableUnits.length})</option>
              {availableUnits.map((u) => (
                <option key={u.id} value={u.id}>
                  Unit {u.id}: {u.title}
                </option>
              ))}
            </select>
          </div>

          <div style={{ alignSelf: 'flex-end' }} className="meta-row">
            <button type="button" className="btn btn-secondary" onClick={() => window.print()}>
              <Printer size={18} aria-hidden="true" />
              <span>Print Filtered Cards (A4)</span>
            </button>
            <Link to="/portfolio" className="btn btn-secondary">
              View Local Passport
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="teacher-list-heading" className="stack-md">
        <h2 id="teacher-list-heading">
          Showing {filtered.length} of {allMissions.length} mission blocks
        </h2>

        <div className="missions-list">
          {filtered.map(({ grade, unit, mission }) => {
            const lessonConfig = getMissionLessonConfig(mission.id);
            const draft = envelope.drafts[mission.id];
            const progressEntry = envelope.progress[mission.id];
            const reviewed = Boolean(draft?.teacherReviewed);

            return (
              <article key={mission.id} className="card stack-sm">
                <div className="meta-row">
                  <span className="pill pill-world">
                    Grade {grade.grade} · Unit {unit.id} · {mission.id}
                  </span>
                  <span className="pill">
                    Weeks {mission.weeks[0]}
                    {mission.weeks[1] !== mission.weeks[0] ? `–${mission.weeks[1]}` : ''}
                  </span>
                  <span className="pill">
                    <Clock size={14} aria-hidden="true" />
                    <span>
                      {formatMinutes(mission.unpluggedMinutes)} offline ·{' '}
                      {formatMinutes(mission.pluggedMinutes)} digital
                    </span>
                  </span>
                  <span className="pill">{ENGINE_LABELS[mission.engine]}</span>
                  <span className="pill pill-ok">Objective tasks auto-checked</span>
                  {mission.teacherReviewRequired ? (
                    <span className="pill pill-warn">Human judgement required (rubric/provenance)</span>
                  ) : (
                    <span className="pill">Self-checkable with rubric</span>
                  )}
                  {progressEntry && progressEntry.status !== 'not-started' && (
                    <span className="pill">
                      Local status: {progressEntry.status}
                      {progressEntry.assisted ? ' (assisted)' : ' (independent)'}
                    </span>
                  )}
                </div>

                <h3 style={{ marginBottom: 0 }}>{mission.title}</h3>
                <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)' }}>
                  <strong>Expected learning outcome:</strong> {lessonConfig?.objective ?? mission.objective}
                  <br />
                  <strong>Subject integration:</strong> {unit.integration}
                  <br />
                  <strong>Suggested unplugged activity:</strong> {mission.offlineTask}
                  <br />
                  <strong>Digital activity:</strong> {mission.digitalActivity}
                  <br />
                  <strong>Evidence &amp; worksheet:</strong> {mission.interactiveWorksheet}
                </p>

                {lessonConfig && (
                  <div
                    className="stack-sm"
                    style={{
                      paddingTop: 10,
                      borderTop: '1.5px solid var(--border-subtle)',
                      fontSize: 'var(--text-sm)',
                    }}
                  >
                    <div>
                      <strong>Low-cost materials:</strong> {lessonConfig.teacher.materials.join(' · ')}
                    </div>
                    <div>
                      <strong>Offline facilitation steps:</strong>
                      <ol style={{ margin: '4px 0 0', paddingLeft: 20 }}>
                        {lessonConfig.teacher.offlineInstructions.map((step) => (
                          <li key={step}>{step}</li>
                        ))}
                      </ol>
                    </div>
                    <div>
                      <strong>Answer key &amp; valid alternatives:</strong>
                      <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
                        {lessonConfig.teacher.expectedSolutions.map((sol) => (
                          <li key={sol}>{sol}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <strong>Common misconceptions:</strong>{' '}
                      {lessonConfig.teacher.misconceptions.join(' ')}
                    </div>
                    <div>
                      <strong>Supporting struggling learners &amp; extension:</strong>{' '}
                      {lessonConfig.teacher.differentiation.join(' ')}{' '}
                      <em>No-device option:</em> {lessonConfig.teacher.noDeviceOption}
                    </div>
                    <div>
                      <strong>Assessment rubric &amp; review checklist:</strong>{' '}
                      {lessonConfig.teacher.review}
                    </div>
                  </div>
                )}

                <div className="meta-row no-print" style={{ paddingTop: 4 }}>
                  <Link to={`/mission/${mission.id}`} className="btn btn-secondary">
                    Open Mission {mission.id}
                  </Link>
                  {lessonConfig && (
                    <button
                      type="button"
                      className={`btn ${reviewed ? 'btn-primary' : 'btn-secondary'}`}
                      aria-pressed={reviewed}
                      onClick={() => setTeacherReviewed(lessonConfig, !reviewed)}
                    >
                      <CheckCircle2 size={18} aria-hidden="true" />
                      <span>
                        {reviewed
                          ? 'Reviewed Locally (Click to Undo)'
                          : 'Mark Artifact Reviewed Locally'}
                      </span>
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
