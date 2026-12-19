import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import type { MissionLessonConfig, WorkedExampleSection } from '@/features/worksheets/types';

interface WatchAndLearnCardProps {
  config: MissionLessonConfig;
  grade: 3 | 4 | 5 | 6;
  reducedMotion: boolean;
  onCompletedWatch?: () => void;
}

/**
 * Derives a clear, non-spoiling parallel worked example for any mission that does not
 * define a custom `workedExample` block in JSON—ensuring 59/59 missions have Stage C (Watch & Learn).
 */
export function resolveWorkedExample(
  config: MissionLessonConfig,
  grade: 3 | 4 | 5 | 6,
): WorkedExampleSection {
  if (config.workedExample && config.workedExample.steps.length > 0) {
    return config.workedExample;
  }

  const firstTask = config.worksheet.find((t) => t.step === 'play') ?? config.worksheet[0];
  const hintSummary =
    firstTask && 'hint' in firstTask && firstTask.hint
      ? firstTask.hint
      : config.connect.predictionNote;

  return {
    title: `Worked Example: ${config.title}`,
    summary:
      grade <= 4
        ? 'Watch how Binni solves a similar example one step at a time before you try.'
        : 'Follow this step-by-step demonstration to see how the method works before testing your own case.',
    steps: [
      {
        label: '1. Read the goal',
        detail: config.objective,
        whyItWorks: 'Knowing the exact goal stops guesswork before you touch any control.',
      },
      {
        label: '2. Notice the rule or pattern',
        detail: config.connect.predictionNote,
        whyItWorks: 'Connecting the rule to an everyday example makes it easier to check.',
      },
      {
        label: '3. Apply one careful step and test',
        detail: hintSummary,
        whyItWorks: 'Testing one change at a time shows clearly what caused the outcome.',
      },
      {
        label: '4. Check the result and revise if needed',
        detail:
          'Compare your output against the rule. If something does not match, trace one step backwards instead of guessing.',
        whyItWorks: 'Checking evidence is how programmers and scientists debug reliably.',
      },
    ],
  };
}

export function WatchAndLearnCard({
  config,
  grade,
  reducedMotion,
  onCompletedWatch,
}: WatchAndLearnCardProps) {
  const worked = resolveWorkedExample(config, grade);
  const [stepIdx, setStepIdx] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);

  const total = worked.steps.length;
  const activeStep = worked.steps[stepIdx] ?? worked.steps[0]!;

  useEffect(() => {
    if (!autoPlaying || reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= total - 1) {
          setAutoPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 3200);
    return () => window.clearInterval(timer);
  }, [autoPlaying, reducedMotion, total]);

  const goStep = (next: number) => {
    const clamped = Math.max(0, Math.min(total - 1, next));
    setStepIdx(clamped);
    if (clamped === total - 1) {
      onCompletedWatch?.();
    }
  };

  const handleReplay = () => {
    setAutoPlaying(false);
    setStepIdx(0);
  };

  const spokenText = `${activeStep.label}. ${activeStep.detail}. Why this works: ${activeStep.whyItWorks}`;

  return (
    <section className="card watch-learn-card stack-sm" aria-labelledby={`watch-heading-${config.missionId}`}>
      <div className="meta-row" style={{ justifyContent: 'space-between' }}>
        <div className="meta-row">
          <CompanionAvatar companionId="binni" expression="demonstrating" size={56} />
          <div>
            <span className="pill pill-world">Stage C · Watch and Learn</span>
            <h2
              id={`watch-heading-${config.missionId}`}
              style={{ fontSize: '1.15rem', margin: '4px 0 0' }}
            >
              {worked.title}
            </h2>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
              {COMPANIONS.binni.name} ({COMPANIONS.binni.mentorTitle}): {worked.summary}
            </p>
          </div>
        </div>

        <ReadAloudButton text={spokenText} label="Listen to step" />
      </div>

      {/* Step progress dots */}
      <div className="meta-row" role="tablist" aria-label="Worked example steps">
        {worked.steps.map((s, idx) => (
          <button
            key={s.label}
            type="button"
            role="tab"
            aria-selected={idx === stepIdx}
            className={`step-chip ${idx === stepIdx ? 'step-chip-active' : ''}`}
            onClick={() => {
              setAutoPlaying(false);
              goStep(idx);
            }}
          >
            Step {idx + 1}
          </button>
        ))}
      </div>

      {/* Active step visual box */}
      <div className="watch-step-box stack-sm" role="tabpanel" aria-live="polite">
        <strong>{activeStep.label}</strong>
        <p style={{ marginBottom: 0 }}>{activeStep.detail}</p>
        <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--world-dark)' }}>
          <strong>Why this works:</strong> {activeStep.whyItWorks}
        </p>
      </div>

      {/* Interactive step/play/pause/repeat controls */}
      <div className="meta-row no-print">
        <button
          type="button"
          className="btn btn-secondary"
          disabled={stepIdx === 0}
          onClick={() => {
            setAutoPlaying(false);
            goStep(stepIdx - 1);
          }}
        >
          <ChevronLeft size={16} aria-hidden="true" />
          <span>Previous step</span>
        </button>

        {!reducedMotion && (
          <button
            type="button"
            className="btn btn-secondary"
            aria-pressed={autoPlaying}
            onClick={() => {
              if (stepIdx >= total - 1) setStepIdx(0);
              setAutoPlaying((v) => !v);
            }}
          >
            {autoPlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            <span>{autoPlaying ? 'Pause demo' : 'Play step by step'}</span>
          </button>
        )}

        <button
          type="button"
          className="btn btn-primary"
          disabled={stepIdx >= total - 1}
          onClick={() => {
            setAutoPlaying(false);
            goStep(stepIdx + 1);
          }}
        >
          <span>Next step ({Math.min(total, stepIdx + 2)}/{total})</span>
          <ChevronRight size={16} aria-hidden="true" />
        </button>

        <button type="button" className="btn btn-secondary" onClick={handleReplay}>
          <RotateCcw size={16} aria-hidden="true" />
          <span>Repeat example</span>
        </button>
      </div>
    </section>
  );
}
