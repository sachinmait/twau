import {
  CheckCircle2,
  Compass,
  HelpCircle,
  Lightbulb,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';
import {
  COMPANIONS,
  EXPRESSION_LABELS,
  type CompanionId,
  type MentorExpression,
} from './companions';

interface CompanionAvatarProps {
  companionId: CompanionId;
  expression?: MentorExpression;
  size?: number;
  decorative?: boolean;
  animated?: boolean;
}

function ExpressionBadgeIcon({ expression }: { expression: MentorExpression }) {
  switch (expression) {
    case 'explaining':
      return <Compass size={13} aria-hidden="true" />;
    case 'thinking':
      return <HelpCircle size={13} aria-hidden="true" />;
    case 'demonstrating':
      return <PlayCircle size={13} aria-hidden="true" />;
    case 'hint':
      return <Lightbulb size={13} aria-hidden="true" />;
    case 'recognising':
      return <CheckCircle2 size={13} aria-hidden="true" />;
    case 'encouraging':
      return <RefreshCw size={13} aria-hidden="true" />;
  }
}

export function CompanionAvatar({
  companionId,
  expression,
  size = 64,
  decorative = false,
  animated = false,
}: CompanionAvatarProps) {
  const companion = COMPANIONS[companionId];
  const exprLabel = expression ? EXPRESSION_LABELS[expression] : undefined;

  return (
    <span
      className={`mentor-avatar-wrap ${expression ? `mentor-expr-${expression}` : ''}`}
      style={{ width: size, height: size }}
      title={exprLabel ? `${companion.name} (${exprLabel})` : companion.name}
    >
      <img
        src={companion.avatarSrc}
        alt={
          decorative
            ? ''
            : exprLabel
              ? `${companion.avatarAlt} Expression: ${exprLabel}.`
              : companion.avatarAlt
        }
        aria-hidden={decorative ? true : undefined}
        width={size}
        height={size}
        className={animated ? 'companion-float' : undefined}
        style={{ width: size, height: size, flexShrink: 0, display: 'block' }}
      />
      {expression && (
        <span
          className={`mentor-expr-badge mentor-expr-badge-${expression}`}
          aria-hidden="true"
        >
          <ExpressionBadgeIcon expression={expression} />
        </span>
      )}
    </span>
  );
}
