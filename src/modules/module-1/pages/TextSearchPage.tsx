import { SimulationPage } from '../components/SimulationPage';
import { useMemo, useState } from 'react';
import { TransitionWalkthrough } from '../components';
import { runTextSearch } from '../engine';

export function TextSearchPage() {
  const [pattern, setPattern] = useState('aba');
  const [text, setText] = useState('ababa');
  const search = useMemo(() => pattern ? runTextSearch(text, pattern) : null, [text, pattern]);

  return (
    <SimulationPage title="Find a pattern"
      hint="Try aba in ababa. The middle a ends the first match and starts the next one.">
      <div className="surface-card grid sm:grid-cols-2 gap-3 p-4">
        <label className="text-sm font-semibold">Find
          <input className="block w-full mt-1 rounded-[var(--radius-sm)] border border-strong bg-surface p-2 font-mono"
            value={pattern} maxLength={12} onChange={e => setPattern(e.target.value)} />
        </label>
        <label className="text-sm font-semibold">In this text
          <input className="block w-full mt-1 rounded-[var(--radius-sm)] border border-strong bg-surface p-2 font-mono"
            value={text} maxLength={500} onChange={e => setText(e.target.value)} />
        </label>
        <div className="sm:col-span-2 flex flex-wrap gap-2">
          {[['aba','ababa'],['101','10101'],['cat','catch']].map(([p,t]) => (
            <button key={p} className="px-3 py-2 text-sm text-accent bg-accent-soft rounded-[var(--radius-sm)]"
              onClick={() => { setPattern(p!); setText(t!); }}>{p} in {t}</button>
          ))}
        </div>
      </div>
      {search ? (
        <TransitionWalkthrough automaton={search.dfa} defaultInput={text} searchPattern={pattern} />
      ) : <p role="status">Enter a pattern to start.</p>}
    </SimulationPage>
  );
}
