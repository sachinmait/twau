import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import { decimalToBits5 } from '@/features/engines/binary/binaryEngine';
import { runGridProgram } from '@/features/engines/grid/gridEngine';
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
  const hasGenericTemplate = config.workedExample?.steps.some((step) =>
    /Identify the goal|Knowing the exact target|Checking the core principle|Observing what changes after each action/i.test(
      `${step.label} ${step.whyItWorks}`,
    ),
  );
  if (config.workedExample && config.workedExample.steps.length > 0 && !hasGenericTemplate) {
    return config.workedExample;
  }

  const task = config.worksheet.find((item) => item.step === 'play') ?? config.worksheet[0];
  if (!task) {
    return config.workedExample!;
  }
  const hint = 'hint' in task ? task.hint : config.connect.predictionNote;
  const firstStep = {
    label: grade <= 4 ? 'Look closely' : 'Set up the example',
    detail: task.prompt,
    whyItWorks: hint,
  };

  if (task.type === 'choice') {
    const answer = task.options.find((option) => option.id === task.answerId);
    if (answer) {
      return {
        title: `A worked example: ${config.title}`,
        summary: 'Follow this example, then try the activity with your own answer.',
        steps: [
          firstStep,
          {
            label: 'Choose the answer that fits',
            detail: answer.text,
            whyItWorks: task.feedback?.correct ?? hint,
          },
          {
            label: 'Check the idea',
            detail: config.understand?.keyRule ?? config.objective,
            whyItWorks: task.feedback?.correct ?? hint,
          },
        ],
      };
    }
  }

  if (task.type === 'reorder') {
    const cardText = new Map(task.cards.map((card) => [card.id, card.text]));
    const ordered = task.workedOrder.map((id) => cardText.get(id)).filter(Boolean);
    if (ordered.length === task.cards.length) {
      return {
        title: `A worked example: ${config.title}`,
        summary: 'Watch the steps move into a valid order before you try another sequence.',
        steps: [
          firstStep,
          {
            label: 'Put the steps in order',
            detail: ordered.map((text, index) => `${index + 1}. ${text}`).join(' → '),
            whyItWorks: task.feedback?.correct ?? hint,
          },
          {
            label: 'Check the sequence',
            detail: ordered.join(' → '),
            whyItWorks: config.understand?.keyRule ?? config.objective,
          },
        ],
      };
    }
  }

  if (task.type === 'match') {
    return {
      title: `A worked example: ${config.title}`,
      summary: 'Connect each pair and read what the match tells you.',
      steps: [
        firstStep,
        {
          label: 'Match the examples',
          detail: task.pairs.map((pair) => `${pair.left} → ${pair.right}`).join('; '),
          whyItWorks: task.feedback?.correct ?? hint,
        },
        {
          label: 'Connect it to the idea',
          detail: config.understand?.keyRule ?? config.objective,
          whyItWorks: task.feedback?.correct ?? hint,
        },
      ],
    };
  }

  if (task.type === 'grid') {
    const result = runGridProgram(task.workedCommands, task.grid);
    return {
      title: `A worked example: ${config.title}`,
      summary: 'Trace each move and check where the robot finishes.',
      steps: [
        firstStep,
        {
          label: 'Run the route',
          detail: `${task.workedCommands.join(' → ')}. The robot ${result.status === 'reached-goal' ? 'reaches the garden' : 'does not reach the goal'} in ${result.trace.length} steps.`,
          whyItWorks: result.status === 'reached-goal' ? task.hint : config.objective,
        },
        {
          label: 'Check the goal',
          detail: `Start at (${task.grid.start.x}, ${task.grid.start.y}); target (${task.grid.goal.x}, ${task.grid.goal.y}).`,
          whyItWorks: config.understand?.keyRule ?? config.objective,
        },
      ],
    };
  }

  if (task.type === 'binary' && task.config.mode === 'bits5') {
    const bits = decimalToBits5(task.config.targetDecimal);
    const activeWeights = [16, 8, 4, 2, 1].filter((_, index) => bits[index] === 1);
    return {
      title: `A worked example: ${config.title}`,
      summary: 'Turn on the place values that add up to the target.',
      steps: [
        firstStep,
        {
          label: 'Choose the bits',
          detail: `${bits.join('')} = ${activeWeights.join(' + ') || '0'} = ${task.config.targetDecimal}.`,
          whyItWorks: 'Each bit shows whether its place value is included.',
        },
        {
          label: 'Check the total',
          detail: `Add the active values: ${activeWeights.join(' + ') || '0'}.`,
          whyItWorks: `The total is ${task.config.targetDecimal}, so the code matches the target.`,
        },
      ],
    };
  }

  return {
    title: `A worked example: ${config.title}`,
    summary: config.understand?.everydayExample ?? config.scenario,
    steps: [
      firstStep,
      {
        label: 'See the idea in context',
        detail: config.understand?.everydayExample ?? hint,
        whyItWorks: config.understand?.explanation ?? config.objective,
      },
      {
        label: 'Check what the example shows',
        detail: config.understand?.keyRule ?? config.objective,
        whyItWorks: config.objective,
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
            <span className="pill pill-world">Worked example</span>
            <h2
              id={`watch-heading-${config.missionId}`}
              style={{ fontSize: '1.15rem', margin: '4px 0 0' }}
            >
              {worked.title}
            </h2>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
              {COMPANIONS.binni.name}: {worked.summary}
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
