import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
  staggerIndex?: number;
  padded?: boolean;
}

export function Card({
  children,
  title,
  subtitle,
  headerAction,
  staggerIndex = 0,
  padded = true,
  className = '',
  style,
  ...rest
}: CardProps) {
  return (
    <section
      className={`surface-card animate-card-enter transition-colors duration-200 ${
        padded ? 'p-4 sm:p-5' : ''
      } ${className}`}
      style={{
        ...style,
        ['--stagger' as string]: staggerIndex,
      }}
      {...rest}
    >
      {(title || subtitle || headerAction) && (
        <header
          className={`flex flex-wrap items-start justify-between gap-3 ${
            padded ? 'mb-3.5' : 'px-4 pt-4 pb-3 sm:px-5'
          } border-b border-subtle pb-3`}
        >
          <div className="min-w-0">
            {title && (
              <h2 className="text-base sm:text-lg font-semibold text-primary tracking-tight">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs sm:text-sm text-text-muted">{subtitle}</p>
            )}
          </div>
          {headerAction && <div className="shrink-0">{headerAction}</div>}
        </header>
      )}
      {children}
    </section>
  );
}
