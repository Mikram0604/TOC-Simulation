import { SimulationPage } from '../components/SimulationPage';
import { useMemo, useState } from 'react';
import { Badge, Table, type TableColumn } from '../ui';
import { TransitionWalkthrough } from '../components';
import {
  buildNthFromEndOneNfa,
  computeNthFromEndBlowup,
  type ComplexityRow,
} from '../engine';

export function ComplexityPage() {
  const [n, setN] = useState(3);

  const blowupRows = useMemo(() => computeNthFromEndBlowup(8), []);
  const activeNfa = useMemo(() => buildNthFromEndOneNfa(n), [n]);

  const maxLog = Math.log2(256); // 2^8 = 256

  const columns: TableColumn<ComplexityRow>[] = [
    { key: 'n', header: 'n', mono: true, render: (r) => r.n },
    {
      key: 'nfa',
      header: 'NFA States (n + 1)',
      mono: true,
      render: (r) => r.nfaStates,
    },
    {
      key: 'dfa',
      header: 'Actual Subset-DFA States',
      mono: true,
      render: (r) => (
        <span className="font-bold text-pink">{r.dfaStates}</span>
      ),
    },
    {
      key: 'expected',
      header: 'Theoretical 2^n',
      mono: true,
      render: (r) => r.expectedDfaStates,
    },
  ];
  return (
    <SimulationPage
      title="Compare machine sizes"
      hint="Move the slider to see how many states each machine needs for the same rule."
    >
      <div className="space-y-5">
        <div className="rounded-[var(--radius-md)] border border-subtle bg-elevated p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="comp-n" className="text-sm font-semibold text-primary">
              Count from the right: <span className="font-mono text-accent">n = {n}</span>
            </label>
            <div className="flex flex-wrap gap-2">
              <Badge tone="teal">NFA states: {n + 1}</Badge>
              <Badge tone="pink">
                DFA states: {blowupRows[n - 1]?.dfaStates ?? Math.pow(2, n)}
              </Badge>
            </div>
          </div>
          <input
            id="comp-n"
            type="range"
            min={1}
            max={8}
            value={n}
            onChange={(e) => setN(Number(e.target.value))}
            className="w-full accent-[var(--accent-primary)] cursor-pointer"
          />

          <details><summary className="cursor-pointer text-accent font-medium">Compare all eight positions</summary>
          <div className="space-y-2 pt-2">
            <div className="text-xs font-semibold text-secondary">
              Compare all positions (log scale)
            </div>
            {blowupRows.map((row) => {
              const nfaPct = Math.max(4, (Math.log2(row.nfaStates) / maxLog) * 100);
              const dfaPct = Math.max(4, (Math.log2(row.dfaStates) / maxLog) * 100);
              const isSelected = row.n === n;
              return (
                <div
                  key={row.n}
                  className={`rounded-[var(--radius-sm)] border p-2 transition-colors ${
                    isSelected
                      ? 'border-accent bg-accent-soft/40'
                      : 'border-subtle bg-surface'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-mono mb-1">
                    <span className="font-semibold text-primary">n = {row.n}</span>
                    <span className="text-secondary">
                      NFA: {row.nfaStates} · DFA: {row.dfaStates} (2^{row.n})
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-teal transition-all duration-300"
                        style={{ width: `${nfaPct}%` }}
                      />
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full rounded-full bg-pink transition-all duration-300"
                        style={{ width: `${dfaPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          </details>
        </div>

        <details><summary className="cursor-pointer text-accent font-medium">Show the numbers</summary>
          <Table
            columns={columns}
            rows={blowupRows}
            rowKey={(r) => String(r.n)}
            rowClassName={(r) => (r.n === n ? 'bg-accent-soft/60' : '')}
            compact
          />
        </details>

        <TransitionWalkthrough
          title={`Try it · Is symbol ${n} from the right a 1?`}
          automaton={activeNfa}
          defaultInput={'0'.repeat(Math.max(0, 1)) + '1' + '0'.repeat(Math.max(0, n - 1))}
          quickInputs={[
            {
              value: '1' + '0'.repeat(Math.max(0, n - 1)),
              expected: 'ACCEPT',
            },
            {
              value: '1' + '0'.repeat(n),
              expected: 'REJECT',
            },
          ]}
        />
      </div>
    </SimulationPage>
  );
}
