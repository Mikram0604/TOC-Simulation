import { ArrowRight, FileText, Pencil, Plus, Search, Upload, X } from 'lucide-react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { ExperimentDefinition } from '@/shared/types';
import { matchesProblem, problemsFor } from '../data/problems';
import { ProblemView } from './ProblemView';
import { StudioHeader } from './StudioHeader';

interface ProblemsProps {
  lab: ExperimentDefinition;
  active: boolean;
  problemId?: string;
  openQuestion: (id?: string) => void;
  switchLab: (number: number) => void;
  completed: boolean;
  markComplete: () => void;
}

const filters = ['All questions', 'Practice', 'PYQs', 'Build your own'] as const;
const fileTypes = '.png,.jpg,.jpeg,.webp,.pdf,.txt,.md';

function Reference({ file, remove }: { file: File; remove: () => void }) {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  useEffect(() => {
    if (/\.(md|txt)$/i.test(file.name)) {
      let cancelled = false;
      file.slice(0, 100000).text().then(content => {
        if (!cancelled) setText(content + (file.size > 100000 ? '\n[Preview limited to 100 KB]' : ''));
      }).catch(() => { if (!cancelled) setText('Could not read this file.'); });
      return () => { cancelled = true; };
    }
    const src = URL.createObjectURL(/\.pdf$/i.test(file.name)
      ? file.slice(0, file.size, 'application/pdf') : file);
    setUrl(src);
    return () => URL.revokeObjectURL(src);
  }, [file]);

  return (
    <div className="mb-4 rounded-2xl border border-border-subtle bg-surface p-4">
      <button type="button" aria-label="Remove reference" onClick={remove} className="float-right rounded-lg p-2 hover:bg-elevated">
        <X className="h-4 w-4" />
      </button>
      <details open>
        <summary className="font-semibold text-accent">{file.name}</summary>
        <p className="my-2 text-sm text-ink-secondary">Local reference only. Choose a matching problem below or build your own.</p>
        {url ? (/\.pdf$/i.test(file.name)
          ? <object data={url} type="application/pdf" aria-label="PDF reference" className="h-80 w-full">
              <a href={url} target="_blank" rel="noreferrer" className="text-accent underline">Open PDF</a>
            </object>
          : <img src={url} alt="Uploaded question" className="mx-auto max-h-80 object-contain" />)
          : <pre className="max-h-72 overflow-auto whitespace-pre-wrap text-sm">{text}</pre>}
      </details>
    </div>
  );
}

export function Problems({ lab, active, problemId, openQuestion, switchLab, completed, markComplete }: ProblemsProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<typeof filters[number]>('All questions');
  const [halting, setHalting] = useState(false);
  const [reference, setReference] = useState<File>();
  const [error, setError] = useState('');
  const [selected, setSelected] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const search = useRef<HTMLInputElement>(null);
  const scroll = useRef<{ y: number; id: string } | null>(null);
  const isPCP = lab.number === 3;
  const all = problemsFor(lab);
  const custom = !!problemId?.startsWith('own-');
  const current = all.find(p => p.item.id === problemId?.replace(/^own-/, ''));
  const collection = all.filter(p => !isPCP || (p.item.launchConfig?.mode === 'halting') === halting);
  // Keep puzzles 1–6 in class order, followed by the short note.
  if (isPCP && !halting) collection.sort((a, b) => Number(!!b.item.launchConfig?.presetId) - Number(!!a.item.launchConfig?.presetId));
  const visible = collection.filter(p => (filter === 'All questions' || (filter === 'PYQs') === p.pyq)
    && matchesProblem(p, query));
  const builder = all.find(p => p.item.id === selected) ?? all[0];
  const builderId = 'own-' + (isPCP ? 'qb-q5i-pcp-note' : builder.item.id);
  const symbolKeys = isPCP ? ['/', '0', '1'] : ['ⁿ', '≥', 'ε', 'ᴿ'];

  useLayoutEffect(() => {
    if (active && !current && scroll.current) {
      const { y, id } = scroll.current;
      scroll.current = null;
      window.scrollTo(0, y);
      document.getElementById(id)?.focus({ preventScroll: true });
    }
  }, [active, current]);

  const open = (id: string) => {
    scroll.current = { y: window.scrollY, id };
    openQuestion(id);
  };

  const attach = (file?: File) => {
    if (!file) return;
    if (!/\.(png|jpe?g|webp|pdf|md|txt)$/i.test(file.name)) {
      setError('Choose a PNG, JPG, WebP, PDF, TXT or MD file.');
      return;
    }
    setReference(file);
    setError('');
  };

  if (current) {
    return (
      <>
        {reference && <Reference file={reference} remove={() => setReference(undefined)} />}
        <ProblemView key={problemId} problem={current} lab={lab} custom={custom} active={active}
          completed={completed} markComplete={markComplete} back={() => {
            if (isPCP) setHalting(current.item.launchConfig?.mode === 'halting');
            openQuestion();
          }} />
      </>
    );
  }

  return (
    <div className="space-y-5">
      <StudioHeader section={lab.number} />
      <nav aria-label="Problem topics" className="flex gap-4 border-b border-border-subtle sm:gap-7">
        {(isPCP ? ['Dominoes', 'Undecidability'] : ['Basic TM', 'Extensions']).map((label, i) => {
          const chosen = isPCP ? halting === (i === 1) : lab.number === i + 1;
          return (
            <button type="button" key={label} aria-pressed={chosen}
              onClick={() => {
                if (isPCP) {
                  setHalting(i === 1);
                  setFilter('All questions');
                  setQuery('');
                } else if (!chosen) switchLab(i + 1);
              }}
              className={`min-h-11 border-b-2 px-1 pb-2 text-sm font-semibold sm:text-base ${
                chosen ? 'border-accent text-accent' : 'border-transparent text-ink-secondary hover:text-accent'
              }`}>{label}</button>
          );
        })}
      </nav>
      <div className="lab-glass rounded-[18px] border border-border-subtle bg-surface"
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); attach(e.dataTransfer.files[0]); }}>
        <div className="flex items-center gap-2 p-2.5 sm:gap-3 sm:pl-5">
          <Search className="h-5 w-5 shrink-0 text-ink-secondary" />
          <input type="search" ref={search} aria-label="Search questions" value={query} placeholder="Search questions…"
            className="h-11 min-w-0 flex-1 rounded-lg bg-transparent px-1 text-sm placeholder:text-ink-muted sm:text-base"
            onChange={e => { setQuery(e.target.value); if (filter === 'Build your own') setFilter('All questions'); }}
            onKeyDown={e => { if (e.key === 'Enter' && query.trim() && visible.length) open(visible[0].item.id); }} />
          <button type="button" onClick={() => fileInput.current?.click()}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-xl bg-accent-soft px-2 text-sm font-semibold text-accent sm:px-4">
            <Plus className="h-4 w-4" /> Add file
          </button>
          <input ref={fileInput} type="file" hidden accept={fileTypes}
            onChange={e => { attach(e.target.files?.[0]); e.target.value = ''; }} />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-border-subtle px-3 py-2 text-xs text-ink-secondary sm:px-4">
          <div className="flex items-center gap-1.5">
            {symbolKeys.map(symbol => (
              <button key={symbol} type="button" aria-label={'Insert ' + symbol} onClick={() => {
                const field = search.current!;
                const start = field.selectionStart ?? query.length;
                const end = field.selectionEnd ?? start;
                setQuery(query.slice(0, start) + symbol + query.slice(end));
                if (filter === 'Build your own') setFilter('All questions');
                field.focus();
                requestAnimationFrame(() => field.setSelectionRange(start + 1, start + 1));
              }} className="h-9 min-w-9 rounded-md border border-border-subtle bg-canvas font-mono text-sm text-accent hover:bg-accent-soft">{symbol}</button>
            ))}
            <span className="ml-1 sm:hidden lg:inline">{isPCP ? 'Search by tile or topic' : 'Search by language or input'}</span>
          </div>
          <span className="hidden items-center gap-1.5 sm:inline-flex">
            <Upload className="h-3.5 w-3.5" /> Drop a reference
            <span className="hidden sm:inline">· PNG · JPG · WebP · PDF · TXT · MD</span>
          </span>
        </div>
      </div>
      {error && <p role="alert" className="text-sm text-reject">{error}</p>}
      {reference && <Reference key={reference.name} file={reference} remove={() => setReference(undefined)} />}
      <div className="flex flex-wrap items-center gap-1 text-sm text-ink-secondary sm:gap-2">
        {filters.map(name => (
          <button key={name} type="button" aria-pressed={filter === name}
            onClick={() => { setFilter(name); if (name === 'Build your own') setQuery(''); }}
            className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3 font-semibold ${
              filter === name ? 'bg-accent text-accent-fg' : 'hover:bg-accent-soft hover:text-accent'
            }`}>
            {name === 'Build your own' && <Pencil className="h-4 w-4" />}{name}
          </button>
        ))}
        {filter !== 'Build your own' && <span role="status" className="ml-auto text-xs sm:text-sm">{visible.length} {visible.length === 1 ? 'question' : 'questions'}</span>}
      </div>
      {filter === 'Build your own' ? (
        <div className="lab-glass space-y-4 rounded-2xl border border-border-subtle bg-surface p-5">
          <h2 className="font-semibold">{isPCP ? 'Build your own domino set' : 'Try a word of your own'}</h2>
          {isPCP ? (
            <p className="text-sm text-ink-secondary">Add a top and bottom string for each domino and try a sequence.</p>
          ) : (
            <label className="block text-sm text-ink-secondary">
              Choose a machine, then replace the sample input with your own word.
              <select value={builder.item.id} onChange={e => setSelected(e.target.value)} aria-label="Choose a machine"
                className="mt-3 block h-11 w-full rounded-lg border border-border-subtle bg-canvas px-2 text-ink">
                {all.map(p => <option key={p.item.id} value={p.item.id}>{lab.number === 2 ? p.check.title : p.formula}</option>)}
              </select>
            </label>
          )}
          <button type="button" id={builderId} onClick={() => open(builderId)}
            className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-accent-fg">
            Open simulation <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : !visible.length ? (
        <div className="rounded-2xl border border-border-subtle bg-surface p-6 text-center">
          <FileText className="mx-auto mb-2 h-6 w-6 text-accent" />
          <p>No questions match these filters.</p>
          <button type="button" onClick={() => { setFilter('All questions'); setQuery(''); }}
            className="mt-2 py-2 font-semibold text-accent">Show all questions</button>
        </div>
      ) : (
        <ol className="space-y-3">
          {visible.map(p => (
            <li key={p.item.id}>
              <button type="button" id={p.item.id} onClick={() => open(p.item.id)}
                className="lab-glass group flex w-full items-center gap-3 rounded-[18px] border border-border-subtle bg-surface px-3 py-5 text-left transition-colors hover:border-accent sm:gap-5 sm:px-6">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent-soft font-serif font-semibold text-accent sm:h-12 sm:w-12">
                  {String(collection.indexOf(p) + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-bold leading-snug tracking-tight group-hover:text-accent sm:text-lg">{p.check.title}</span>
                  <span className="m5-formula mt-1 block text-ink-secondary">{p.formula}</span>
                  <span className="mt-1.5 block text-xs text-ink-muted">
                    {p.pyq ? 'PYQ · ' + p.item.examSessions?.[0] : 'Practice'}
                    {p.item.marks && ' · ' + p.item.marks}
                  </span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-accent" />
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
