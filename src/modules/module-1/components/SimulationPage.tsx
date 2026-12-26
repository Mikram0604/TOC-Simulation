import type { ReactNode } from 'react';

export function SimulationPage({ title, hint, children }: {
  title: string;
  hint: string;
  children: ReactNode;
}) {
  return (
    <section className="animate-page-enter space-y-4" aria-label="Interactive simulation">
      <div className="space-y-1">
        <h1 className="font-display text-3xl sm:text-4xl text-primary">{title}</h1>
        <p className="text-secondary text-sm sm:text-base">{hint}</p>
      </div>
      {children}
    </section>
  );
}
