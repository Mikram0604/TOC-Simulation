const sections = [
  ['Theory and procedures', 'Learn the models, then follow a lab procedure.'],
  ['Turing machines', 'Choose a language and trace the machine one move at a time.'],
  ['Turing machine extensions', 'Compare multiple tapes, branching paths and bounded space.'],
  ['Post Correspondence Problem', 'Match strings with dominoes and explore undecidable problems.'],
];

export function StudioHeader({ section }: { section: number }) {
  const [heading, description] = sections[section];
  return (
    <header className="flex min-h-32 items-center justify-between gap-4">
      <div>
        <p className="mb-2 text-[11px] font-bold uppercase tracking-[.16em] text-accent">
          Theory of computation <span className="mx-1">/</span> Module 05
        </p>
        <h1 className="lab-title">{heading}</h1>
        <p className="mt-3 leading-relaxed text-ink-secondary">{description}</p>
      </div>
      <svg aria-hidden="true" viewBox="0 0 220 128" className="hidden w-[24%] max-w-56 shrink-0 text-accent sm:block">
        <defs>
          <pattern id={`dots-${section}`} width="11" height="11" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1" fill="currentColor" opacity=".18" />
          </pattern>
        </defs>
        <rect width="220" height="128" fill={`url(#dots-${section})`} />
        {section === 3 ? (
          [0, 1, 2].map((n) => (
            <g key={n} transform={`translate(${28 + 60 * n} ${n === 1 ? 12 : 28})`}>
              <rect width="48" height="80" rx="10" className="fill-accent-soft stroke-accent" />
              <path d="M0 40 H48" stroke="currentColor" />
              <g textAnchor="middle" fontSize="16" className="fill-accent font-mono">
                <text x="24" y="26">{['aa','bb','abb'][n]}</text>
                <text x="24" y="65">{['aab','ba','b'][n]}</text>
              </g>
            </g>
          ))
        ) : (
          <>
            <path d="M52 40 H92 l-6 -5 m6 5 -6 5 M128 40 H168 l-6 -5 m6 5 -6 5 M110 60 V76 l-5 -5 m5 5 5 -5"
              stroke="currentColor" strokeWidth="1.5" fill="none" />
            {[0, 1, 2].map(n => (
              <g key={n} transform={`translate(${34 + 76 * n} 40)`}>
                <circle r="17" className={n === 1 ? 'fill-accent' : 'fill-accent-soft stroke-accent'} />
                <text textAnchor="middle" y="5" fontSize="16" className={n === 1 ? 'fill-surface' : 'fill-accent'}>q{n}</text>
              </g>
            ))}
            {['B','X','0','1','1'].map((cell, n) => (
              <g key={n} transform={`translate(${16 + 38 * n} 84)`}>
                <rect width="36" height="32" rx="6" className={n === 2 ? 'fill-accept-soft stroke-accept' : 'fill-surface stroke-border-subtle'} />
                <text x="18" y="21" textAnchor="middle" className="fill-ink font-mono">{cell}</text>
              </g>
            ))}
          </>
        )}
      </svg>
    </header>
  );
}
