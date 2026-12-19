import { HelpCircle, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { ReadAloudButton } from '@/features/audio/localSpeech';
import { CompanionAvatar } from '@/features/companions/CompanionAvatar';
import { COMPANIONS } from '@/features/companions/companions';
import type { WorksheetMode } from '@/features/progress/storage';
import type { HintLadder } from '@/features/worksheets/types';

interface HintLadderBoxProps {
  hint: string;
  hintLadder?: HintLadder;
  mode: WorksheetMode;
  recommendedLevel?: 0 | 1 | 2 | 3 | 4 | 5;
  onRevealWorkedExample?: () => void;
  onRequestFreshPractice?: () => void;
}

/**
 * Consistent 5-Level Contextual "Need Help?" Mentor System.
 * 1. Guiding question (Kiko)
 * 2. Conceptual clue (Kiko)
 * 3. Highlight relevant object or step (Kiko)
 * 4. Similar worked example (Binni)
 * 5. Solution explanation + fresh practice invitation (Kiko; marks assisted without penalty)
 */
export function HintLadderBox({
  hint,
  hintLadder,
  mode,
  recommendedLevel = 0,
  onRevealWorkedExample,
  onRequestFreshPractice,
}: HintLadderBoxProps) {
  const [level, setLevel] = useState<0 | 1 | 2 | 3 | 4 | 5>(0);

  const guidingQuestion =
    hintLadder?.guidingQuestion ??
    'What is the rule or relationship this task is asking you to check first?';
  const conceptualClue = hintLadder?.recall ?? hint;
  const highlightStep =
    hintLadder?.highlight ??
    `Check the main step or control carefully: ${hint}`;
  const similarExample =
    hintLadder?.similarExample ??
    `Compare your steps with the Watch and Learn worked example above, then test one change at a time.`;
  const solutionExplanation =
    hintLadder?.workedExample ??
    `${hint} After checking this explanation, try a fresh practice round independently.`;

  const advance = () => {
    const next = Math.min(5, level + 1) as 1 | 2 | 3 | 4 | 5;
    setLevel(next);
    if (next >= 4 && onRevealWorkedExample) {
      onRevealWorkedExample();
    }
  };

  const activeMentor = level === 4 ? COMPANIONS.binni : COMPANIONS.kiko;
  const activeExpression =
    level === 4 ? 'demonstrating' : level === 5 ? 'encouraging' : level === 3 ? 'thinking' : 'hint';

  const latestText =
    level === 1
      ? guidingQuestion
      : level === 2
        ? conceptualClue
        : level === 3
          ? highlightStep
          : level === 4
            ? similarExample
            : solutionExplanation;

  const buttonLabel =
    level === 0
      ? 'Need Help?'
      : level === 1
        ? 'More help: Conceptual clue (2/5)'
        : level === 2
          ? 'More help: Highlight key step (3/5)'
          : level === 3
            ? 'More help: Similar worked example (4/5)'
            : level === 4
              ? 'Explain solution & practise again (5/5)'
              : 'All 5 help steps shown';

  return (
    <div className="hint-box stack-sm no-print">
      <div className="meta-row">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={advance}
          disabled={level >= 5}
        >
          <HelpCircle size={18} aria-hidden="true" />
          <span>{buttonLabel}</span>
        </button>

        {level > 0 && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => setLevel(0)}
          >
            <RotateCcw size={16} aria-hidden="true" />
            <span>Hide help</span>
          </button>
        )}

        {level > 0 && <ReadAloudButton text={latestText} label="Listen to hint" />}

        {level === 0 && recommendedLevel >= 2 && (
          <span className="pill pill-warn">
            Kiko suggests opening Need Help (Step {recommendedLevel}/5)
          </span>
        )}

        {mode === 'guided' && level === 0 && recommendedLevel === 0 && (
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
            Guided support available. Using hints is never penalised.
          </span>
        )}
      </div>

      {level >= 1 && (
        <div className="mentor-help-panel stack-sm" role="status" aria-live="polite">
          <div className="meta-row" style={{ alignItems: 'center' }}>
            <CompanionAvatar
              companionId={activeMentor.id}
              expression={activeExpression}
              size={52}
            />
            <div>
              <strong>
                {activeMentor.name} · {activeMentor.mentorTitle}
              </strong>
              <div style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-secondary)' }}>
                Step {level} of 5 progressive support
              </div>
            </div>
          </div>

          <ol className="help-steps-list">
            <li>
              <strong>1. Guiding question:</strong> {guidingQuestion}
            </li>
            {level >= 2 && (
              <li>
                <strong>2. Conceptual clue:</strong> {conceptualClue}
              </li>
            )}
            {level >= 3 && (
              <li>
                <strong>3. Highlight what to check:</strong> {highlightStep}
              </li>
            )}
            {level >= 4 && (
              <li>
                <strong>4. Similar worked example (Binni):</strong> {similarExample}
              </li>
            )}
            {level >= 5 && (
              <li>
                <strong>5. Solution explanation (recorded as assisted):</strong>{' '}
                {solutionExplanation}
              </li>
            )}
          </ol>

          {level === 5 && onRequestFreshPractice && (
            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={onRequestFreshPractice}
              >
                Try a fresh practice problem independently
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
