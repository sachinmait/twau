import { ArrowRight, BookOpen, Clock, Compass, Layers, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { KidIcon, type KidIconName } from '@/components/KidIcon';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANION_LIST, COMPANIONS, type CompanionId } from '@/features/companions/companions';
import {
  curriculum,
  getDeterministicSpotlightMission,
  getMissionCount,
  getUnitCount,
  GRADE_WORLD_META,
} from '@/features/curriculum/curriculum';
import { OnboardingModal } from '@/features/onboarding/OnboardingModal';
import { useProgress } from '@/features/progress/ProgressContext';

export function HomePage() {
  const { envelope, setCompanion } = useProgress();
  const [liveNotice, setLiveNotice] = useState('');
  const [tourOpen, setTourOpen] = useState(false);
  const activeCompanion = COMPANIONS[envelope.preferences.companionId];
  const spotlight = getDeterministicSpotlightMission(0);
  const startedCount = Object.values(envelope.progress).filter(
    (p) => p.status !== 'not-started',
  ).length;

  const handleSelectCompanion = (id: CompanionId) => {
    setCompanion(id);
    setLiveNotice(`Companion switched to ${COMPANIONS[id].name}, the ${COMPANIONS[id].species}.`);
  };

  return (
    <div className="stack-lg">
      <div className="sr-only" role="status" aria-live="polite">
        {liveNotice}
      </div>

      <OnboardingModal open={tourOpen} onClose={() => setTourOpen(false)} />

      {/* Playful Field-Notebook Quest Trail Hero */}
      <section className="hero-panel" aria-labelledby="home-heading">
        <div className="stack-md">
          <div className="meta-row">
            <span className="pill pill-world">
              <Sparkles size={15} aria-hidden="true" />
              <span>Grades 3–6 · {getUnitCount()} Units · {getMissionCount()} Missions</span>
            </span>
            <span className="pill">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>No sign-in · Local browser only</span>
            </span>
          </div>

          <h1 id="home-heading">CT Quest Field Notebook</h1>
          <p>
            Discover, understand, practise and apply Computational Thinking and Artificial
            Intelligence across Grades 3 to 6, guided step by step by four virtual mentors.
          </p>

          <div className="companion-bubble">
            <CompanionAvatar companionId={activeCompanion.id} expression="explaining" size={74} animated />
            <div>
              <strong>
                {activeCompanion.name} · {activeCompanion.mentorTitle}
              </strong>
              <p style={{ marginBottom: 4 }}>{activeCompanion.homeGreeting}</p>
              <p style={{ marginBottom: 0, fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                {activeCompanion.responsibility}
              </p>
            </div>
          </div>

          <div className="meta-row">
            {envelope.lastVisitedRoute && startedCount > 0 && (
              <Link to={envelope.lastVisitedRoute} className="btn btn-primary">
                <span>Continue where you left off</span>
                <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setTourOpen(true)}
            >
              <Compass size={18} aria-hidden="true" />
              <span>First time here? Take a quick tour</span>
            </button>
          </div>
        </div>

        {/* Virtual Mentor Picker */}
        <div className="stack-sm">
          <h2 style={{ fontSize: '1.15rem', marginBottom: 4 }}>Your four virtual learning mentors</h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)', marginBottom: 8 }}>
            Choose a preferred mentor below. Each mentor also joins automatically during their
            teaching stage (Concepts, Activities, Problem-Solving and Reflection).
          </p>
          <div className="companion-picker-grid" role="group" aria-label="Choose a preferred mentor">
            {COMPANION_LIST.map((comp) => {
              const selected = comp.id === activeCompanion.id;
              return (
                <button
                  key={comp.id}
                  type="button"
                  className="companion-btn"
                  aria-pressed={selected}
                  onClick={() => handleSelectCompanion(comp.id)}
                >
                  <CompanionAvatar companionId={comp.id} size={56} decorative />
                  <span>{comp.name}</span>
                  <span style={{ fontWeight: 600, color: 'var(--ink-secondary)' }}>
                    {comp.mentorTitle}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Four Grade Worlds */}
      <section aria-labelledby="worlds-heading" className="stack-md">
        <div className="section-header">
          <div>
            <h2 id="worlds-heading" style={{ marginBottom: 4 }}>
              Choose your grade world
            </h2>
            <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
              Every grade stays reachable at any time, with no content locks, no streaks, and no
              timers.
            </p>
          </div>
          <Link to="/teacher" className="btn btn-secondary">
            <BookOpen size={18} aria-hidden="true" />
            <span>Teacher Guide</span>
          </Link>
        </div>

        <div className="worlds-grid">
          {curriculum.grades.map((gradeSpec) => {
            const meta = GRADE_WORLD_META[gradeSpec.grade];
            const gradeIconMap: Record<number, KidIconName> = {
              3: 'seedling',
              4: 'puzzle',
              5: 'flask',
              6: 'scale',
            };
            const missionTotal = gradeSpec.units.reduce((sum, u) => sum + u.missions.length, 0);
            const pluggedHours = gradeSpec.annualHours * gradeSpec.pluggedRatio;
            const unpluggedHours = gradeSpec.annualHours - pluggedHours;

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
                  <div className="meta-row">
                    <span className="pill pill-world">
                      <KidIcon name={gradeIconMap[gradeSpec.grade] ?? 'compass'} size={14} />
                      <span>Grade {gradeSpec.grade}</span>
                    </span>
                    <span className="pill">{meta.ageBand}</span>
                  </div>

                  <h3 id={`grade-card-${gradeSpec.grade}`} style={{ marginBottom: 0 }}>
                    {gradeSpec.world}
                  </h3>
                  <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>{meta.tagline}</p>

                  <div className="meta-row" style={{ fontSize: 'var(--text-xs)' }}>
                    <span className="pill">
                      <Layers size={14} aria-hidden="true" />
                      <span>
                        {gradeSpec.units.length} units · {missionTotal} missions
                      </span>
                    </span>
                    <span className="pill">
                      <Clock size={14} aria-hidden="true" />
                      <span>
                        {gradeSpec.annualHours}h ({unpluggedHours}h offline / {pluggedHours}h
                        digital)
                      </span>
                    </span>
                  </div>

                  <div className="world-card-footer">
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                      {meta.ratioLabel}
                    </span>
                    <Link to={`/grade/${gradeSpec.grade}`} className="btn btn-primary">
                      <span>Explore Grade {gradeSpec.grade}</span>
                      <ArrowRight size={18} aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Full Curriculum Spotlight + Local Privacy Summary */}
      <section className="card stack-sm" aria-labelledby="spotlight-heading">
        <div className="meta-row">
          <span className="pill pill-ok">Full Curriculum Live: Grades 3–6 (59/59 Missions)</span>
          <span className="pill">16 Unit Artifacts · Local ML &amp; Community Capstone</span>
        </div>
        <h2 id="spotlight-heading" style={{ fontSize: '1.2rem', marginBottom: 0 }}>
          Start exploring: {spotlight.id} — {spotlight.title}
        </h2>
        <p style={{ marginBottom: 0, color: 'var(--ink-secondary)' }}>
          All 59 missions across Grades 3–6 (16 units) are playable directly in your browser with
          interactive worksheets, offline classroom facilitation tasks, real local ML labs, fact
          checking, and the Grade 6 Community Capstone—with zero accounts or external requests.
        </p>
        <div className="meta-row" style={{ marginTop: 8 }}>
          <Link to={`/mission/${spotlight.id}`} className="btn btn-primary">
            <span>Start Grade 3 ({spotlight.id})</span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <Link to="/grade/6" className="btn btn-secondary">
            <span>Explore Grade 6 AI &amp; Capstone</span>
          </Link>
          <Link to="/portfolio" className="btn btn-secondary">
            <span>Open Skill Passport</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
