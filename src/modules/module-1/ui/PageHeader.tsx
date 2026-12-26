import type { ReactNode } from 'react';
import { Badge, type BadgeTone } from './Badge';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  moduleLabel?: string;
  badgeText?: string;
  badgeTone?: BadgeTone;
  actions?: ReactNode;
  gradient?: boolean;
}

export function PageHeader({
  title,
  subtitle,
  moduleLabel,
  badgeText,
  badgeTone = 'accent',
  actions,
}: PageHeaderProps) {
  return (
    <header className="surface-card p-5 sm:p-6 border-l-4 border-l-accent">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {moduleLabel && (
              <span className="text-xs font-semibold uppercase tracking-[1.25px] text-accent">
                {moduleLabel}
              </span>
            )}
            {badgeText && <Badge tone={badgeTone}>{badgeText}</Badge>}
          </div>
          <h1 className="lab-question text-2xl sm:text-3xl lg:text-4xl font-normal text-primary">
            {title}
          </h1>
          {subtitle && (
            <p className="max-w-3xl text-sm sm:text-base text-secondary leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="shrink-0 flex flex-wrap gap-2">{actions}</div>}
      </div>
    </header>
  );
}
