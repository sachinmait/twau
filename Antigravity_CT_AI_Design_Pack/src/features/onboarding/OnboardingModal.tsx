import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import {
  COMPANIONS,
  type CompanionId,
  type MentorExpression,
} from '@/features/companions/companions';

interface TourStep {
  mentorId: CompanionId;
  expression: MentorExpression;
  title: string;
  body: string;
  tip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    mentorId: 'tara',
    expression: 'explaining',
    title: '1. Choose any grade and start with Discover',
    body: 'Pick Grade 3, 4, 5 or 6 on the Quest Trail. Nothing is locked. Every mission begins with a familiar question and a short concept explanation.',
    tip: 'You can revisit any earlier mission at any time without losing your saved work.',
  },
  {
    mentorId: 'binni',
    expression: 'demonstrating',
    title: '2. Watch a worked example, then practise',
    body: 'Inside Step 3 (Play), use Watch and Learn to see how an example works step by step. You can pause, repeat or listen to instructions before trying your own activity.',
    tip: 'Hands-on offline activities list their materials and note whether an adult should help.',
  },
  {
    mentorId: 'kiko',
    expression: 'hint',
    title: '3. Use Need Help whenever you get stuck',
    body: 'Every activity has a 5-step Need Help button. Mistakes are never penalised. If you solve a task with hints, you can try a fresh practice problem independently.',
    tip: 'Use Pause anytime you want a screen break.',
  },
  {
    mentorId: 'nila',
    expression: 'recognising',
    title: '4. Save locally and build your Learning Passport',
    body: 'Your worksheet drafts, reflections, artifacts and unit stamps save automatically in this browser with no login or password. Open Settings to export a backup or prepare offline mode.',
    tip: 'On shared school computers, switch to Guest Mode or clear local data when finished.',
  },
];

interface OnboardingModalProps {
  open: boolean;
  onClose: () => void;
}

export function OnboardingModal({ open, onClose }: OnboardingModalProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const step = TOUR_STEPS[stepIdx] ?? TOUR_STEPS[0]!;
  const mentor = COMPANIONS[step.mentorId];
  const isLast = stepIdx === TOUR_STEPS.length - 1;

  return (
    <div className="modal-backdrop" role="presentation">
      <div
        className="modal-dialog card stack-md"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <span className="pill pill-world">
            <Compass size={14} aria-hidden="true" />
            <span>
              Quick Guided Tour ({stepIdx + 1} of {TOUR_STEPS.length})
            </span>
          </span>
          <div className="meta-row">
            <ReadAloudButton text={`${step.title}. ${step.body} ${step.tip}`} label="Listen" />
            <button
              type="button"
              className="btn btn-secondary"
              aria-label="Close guided tour"
              onClick={onClose}
            >
              <X size={16} aria-hidden="true" />
              <span>Skip tour</span>
            </button>
          </div>
        </div>

        <div className="companion-bubble">
          <CompanionAvatar companionId={mentor.id} expression={step.expression} size={68} />
          <div>
            <strong>
              {mentor.name} · {mentor.mentorTitle}
            </strong>
            <h2 id="onboarding-title" style={{ fontSize: '1.2rem', margin: '4px 0' }}>
              {step.title}
            </h2>
            <p style={{ marginBottom: 4 }}>{step.body}</p>
            <p style={{ marginBottom: 0, fontSize: 'var(--text-sm)', color: 'var(--world-dark)' }}>
              {step.tip}
            </p>
          </div>
        </div>

        <div className="meta-row" style={{ justifyContent: 'space-between' }}>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Previous</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setStepIdx((i) => Math.min(TOUR_STEPS.length - 1, i + 1))}
            >
              <span>Next ({stepIdx + 2}/{TOUR_STEPS.length})</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <button type="button" className="btn btn-primary" onClick={onClose}>
              <span>Start Learning</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
