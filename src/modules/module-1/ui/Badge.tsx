import type { ReactNode } from 'react';

export type BadgeTone =
  | 'neutral'
  | 'accent'
  | 'pink'
  | 'amber'
  | 'teal'
  | 'accept'
  | 'reject'
  | 'running'
  | 'warn';

export interface BadgeProps {
  tone?: BadgeTone;
  pop?: boolean;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: 'bg-muted text-secondary border-subtle',
  accent: 'bg-accent-soft text-accent border-accent/30',
  pink: 'bg-pink-soft text-pink border-pink/30',
  amber: 'bg-amber-soft text-amber border-amber/30',
  teal: 'bg-teal-soft text-teal border-teal/30',
  accept: 'bg-accept-bg text-accept border-accept-border',
  reject: 'bg-reject-bg text-reject border-reject-border',
  running: 'bg-running-bg text-running border-running-border',
  warn: 'bg-warn-bg text-warn border-warn-border',
};

export function Badge({
  tone = 'neutral',
  pop = false,
  children,
  className = '',
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-wide ${
        TONE_CLASSES[tone]
      } ${pop ? 'animate-badge-pop' : ''} ${className}`}
    >
      {children}
    </span>
  );
}
