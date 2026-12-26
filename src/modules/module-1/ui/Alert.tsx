import type { ReactNode } from 'react';

export type AlertTone = 'info' | 'accept' | 'reject' | 'warn';

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  className?: string;
}

const ALERT_CLASSES: Record<AlertTone, string> = {
  info: 'bg-running-bg border-running-border text-primary',
  accept: 'bg-accept-bg border-accept-border text-primary',
  reject: 'bg-reject-bg border-reject-border text-primary',
  warn: 'bg-warn-bg border-warn-border text-primary',
};

const TITLE_COLORS: Record<AlertTone, string> = {
  info: 'text-running',
  accept: 'text-accept',
  reject: 'text-reject',
  warn: 'text-warn',
};

export function Alert({
  tone = 'info',
  title,
  children,
  className = '',
}: AlertProps) {
  return (
    <div
      role={tone === 'reject' || tone === 'warn' ? 'alert' : 'status'}
      className={`rounded-[var(--radius-md)] border px-3.5 py-2.5 text-sm ${ALERT_CLASSES[tone]} ${className}`}
    >
      {title && (
        <div className={`font-semibold text-xs uppercase tracking-wider mb-1 ${TITLE_COLORS[tone]}`}>
          {title}
        </div>
      )}
      <div className="text-secondary leading-relaxed">{children}</div>
    </div>
  );
}
