import { SimulationPage } from '../components/SimulationPage';
import { useMemo, useState } from 'react';
import { Badge, Card } from '../ui';
import { EPSILON } from '../automaton';

function generateSigmaK(alphabet: string[], k: number, limit = 64): {
  strings: string[];
  totalCount: number;
  truncated: boolean;
} {
  if (alphabet.length === 0) return { strings: [], totalCount: 0, truncated: false };
  const totalCount = Math.pow(alphabet.length, k);
  if (k === 0) return { strings: [EPSILON], totalCount: 1, truncated: false };

  let current: string[] = [''];
  for (let len = 0; len < k; len++) {
    const next: string[] = [];
    for (const s of current) {
      for (const sym of alphabet) {
        next.push(s + sym);
        if (next.length >= limit && len === k - 1) {
          return { strings: next, totalCount, truncated: totalCount > next.length };
        }
      }
      if (next.length > limit * 2) break;
    }
    current = next;
  }
  return {
    strings: current.slice(0, limit),
    totalCount,
    truncated: totalCount > limit,
  };
}

export function FoundationsPage() {
  const [alphabetInput, setAlphabetInput] = useState('0, 1');
  const [word, setWord] = useState('010');
  const [powerK, setPowerK] = useState(2);

  const alphabet = useMemo(
    () =>
      Array.from(
        new Set(
          alphabetInput
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s.length > 0 && s !== EPSILON)
        )
      ),
    [alphabetInput]
  );

  const prefixes = useMemo(() => {
    const out: string[] = [EPSILON];
    for (let i = 1; i <= word.length; i++) out.push(word.slice(0, i));
    return out;
  }, [word]);

  const suffixes = useMemo(() => {
    const out: string[] = [EPSILON];
    for (let i = word.length - 1; i >= 0; i--) out.push(word.slice(i));
    return out;
  }, [word]);

  const substrings = useMemo(() => {
    const set = new Set<string>([EPSILON]);
    for (let i = 0; i < word.length; i++) {
      for (let j = i + 1; j <= word.length; j++) {
        set.add(word.slice(i, j));
      }
    }
    return Array.from(set);
  }, [word]);

  const sigmaK = useMemo(
    () => generateSigmaK(alphabet, powerK, 64),
    [alphabet, powerK]
  );
  return (
    <SimulationPage
      title="Explore a string"
      hint="Type a word to see its parts. Move the slider to build new words of a chosen length."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded-[var(--radius-md)] border border-subtle bg-elevated p-3.5">
          <div>
            <label htmlFor="f-alpha" className="block text-xs font-semibold text-secondary mb-1">
              Symbols to use (separate with commas)
            </label>
            <input
              id="f-alpha"
              type="text"
              value={alphabetInput} maxLength={80}
              onChange={(e) => setAlphabetInput(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-2.5 py-1.5 font-mono text-sm text-primary"
            />
          </div>

          <div>
            <label htmlFor="f-word" className="block text-xs font-semibold text-secondary mb-1">
              Your word (blank means empty)
            </label>
            <input
              id="f-word"
              type="text"
              value={word} maxLength={48}
              onChange={(e) => setWord(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-2.5 py-1.5 font-mono text-sm text-primary"
            />
          </div>

          <div>
            <label htmlFor="f-k" className="block text-xs font-semibold text-secondary mb-1">
              Length of new words ({powerK})
            </label>
            <input
              id="f-k"
              type="range"
              min={0}
              max={4}
              value={powerK}
              onChange={(e) => setPowerK(Number(e.target.value))}
              className="w-full accent-[var(--accent-primary)] mt-2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card title="Your word in parts" padded className="bg-elevated">
            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="flex flex-wrap gap-2">
                <Badge tone="accent">w = {word === '' ? EPSILON : `"${word}"`}</Badge>
                <Badge tone="teal">Length = {word.length}</Badge>
                <Badge tone="pink">
                  Backwards = {word === '' ? EPSILON : `"${word.split('').reverse().join('')}"`}
                </Badge>
              </div>

              <div>
                <span className="font-semibold text-primary">Starts with · prefixes ({prefixes.length}): </span>
                <span className="font-mono text-secondary">{prefixes.join(', ')}</span>
              </div>
              <div>
                <span className="font-semibold text-primary">Ends with · suffixes ({suffixes.length}): </span>
                <span className="font-mono text-secondary">{suffixes.join(', ')}</span>
              </div>
              <div>
                <span className="font-semibold text-primary">
                  All parts · substrings ({substrings.length}):{' '}
                </span>
                <span className="font-mono text-secondary">{substrings.join(', ')}</span>
              </div>
            </div>
          </Card>

          <Card
            title={`Words of length ${powerK} (${sigmaK.totalCount} total)`}
            padded
            className="bg-elevated"
          >
            <div className="space-y-2 text-xs sm:text-sm">
              <p className="text-text-muted">
                Formula:{' '}
                <code className="font-mono text-primary">
                  |Σ^{powerK}| = {alphabet.length}^{powerK} = {sigmaK.totalCount}
                </code>
              </p>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto">
                {sigmaK.strings.map((s, idx) => (
                  <span
                    key={idx}
                    className="rounded-[var(--radius-sm)] border border-subtle bg-surface px-2 py-0.5 font-mono text-xs text-primary"
                  >
                    {s}
                  </span>
                ))}
                {sigmaK.truncated && (
                  <span className="text-xs text-text-muted self-center">
                    ...showing first {sigmaK.strings.length} of {sigmaK.totalCount}
                  </span>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </SimulationPage>
  );
}
