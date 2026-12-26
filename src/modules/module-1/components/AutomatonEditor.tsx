import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import {
  EPSILON,
  type AutomatonDraft,
  type AutomatonKind,
  type ValidationResult,
} from '../automaton';
import { parseCommaList } from '../engine';

export interface AutomatonPreset {
  id: string;
  label: string;
  draft: AutomatonDraft;
  sampleInputs?: Array<{ value: string; label?: string; expected?: 'ACCEPT' | 'REJECT' }>;
}

export interface AutomatonEditorProps {
  draft: AutomatonDraft;
  validation: ValidationResult;
  onChange: (next: AutomatonDraft) => void;
  presets?: AutomatonPreset[];
  selectedPresetId?: string;
  onSelectPreset?: (presetId: string) => void;
  lockKind?: boolean;
}

export function AutomatonEditor({
  draft,
  validation,
  onChange,
  presets,
  selectedPresetId,
  onSelectPreset,
  lockKind = false,
}: AutomatonEditorProps) {
  const states = parseCommaList(draft.statesText);
  const alphabet = parseCommaList(draft.alphabetText);
  const columns = draft.kind === 'ENFA' ? [...new Set([...alphabet, EPSILON])] : [...alphabet];

  const updateCell = (state: string, symbol: string, value: string) => {
    onChange({
      ...draft,
      table: {
        ...draft.table,
        [state]: {
          ...(draft.table[state] ?? {}),
          [symbol]: value,
        },
      },
    });
  };

  const handleKindChange = (kind: AutomatonKind) => {
    onChange({ ...draft, kind });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        {presets && presets.length > 0 && onSelectPreset && (
          <div className="min-w-0 w-full flex-1 sm:max-w-sm">
            <label
              htmlFor="preset-select"
              className="block text-xs font-semibold text-secondary mb-1"
            >
              Example
            </label>
            <select
              id="preset-select"
              value={selectedPresetId ?? ''}
              onChange={(e) => onSelectPreset(e.target.value)}
              className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-3 py-2 text-xs sm:text-sm text-primary"
            >
              {presets.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>
        )}

      </div>
      <details open={presets ? undefined : true} className="space-y-3">
        <summary className={presets ? "cursor-pointer text-sm font-semibold text-accent" : "hidden"}>Edit states and arrows</summary>
        {!lockKind && (
          <div>
            <span className="block text-xs font-semibold text-secondary mb-1">
              Machine Mode
            </span>
            <div className="inline-flex rounded-[var(--radius-sm)] border border-subtle bg-muted p-0.5">
              {(['DFA', 'NFA', 'ENFA'] as AutomatonKind[]).map((k) => (
                <Button
                  key={k}
                  size="sm"
                  variant={draft.kind === k ? 'primary' : 'ghost'}
                  onClick={() => handleKindChange(k)}
                >
                  {k === 'ENFA' ? 'ε-NFA' : k}
                </Button>
              ))}
            </div>
          </div>
        )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label
            htmlFor="ed-states"
            className="block text-xs font-semibold text-secondary mb-1"
          >
            States Q (comma-separated)
          </label>
          <input
            id="ed-states" maxLength={120}
            type="text"
            value={draft.statesText}
            onChange={(e) => onChange({ ...draft, statesText: e.target.value })}
            placeholder="q0, q1, q2"
            className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-2.5 py-1.5 font-mono text-xs sm:text-sm text-primary"
          />
        </div>

        <div>
          <label
            htmlFor="ed-alphabet"
            className="block text-xs font-semibold text-secondary mb-1"
          >
            Alphabet Σ (no ε)
          </label>
          <input
            id="ed-alphabet" maxLength={40}
            type="text"
            value={draft.alphabetText}
            onChange={(e) => onChange({ ...draft, alphabetText: e.target.value })}
            placeholder="0, 1"
            className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-2.5 py-1.5 font-mono text-xs sm:text-sm text-primary"
          />
        </div>

        <div>
          <label
            htmlFor="ed-start"
            className="block text-xs font-semibold text-secondary mb-1"
          >
            Start State q₀
          </label>
          <select
            id="ed-start"
            value={draft.start}
            onChange={(e) => onChange({ ...draft, start: e.target.value })}
            className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-2.5 py-1.5 font-mono text-xs sm:text-sm text-primary"
          >
            {states.length === 0 ? (
              <option value="">(no states)</option>
            ) : (
              states.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label
            htmlFor="ed-finals"
            className="block text-xs font-semibold text-secondary mb-1"
          >
            Accepting States F
          </label>
          <input
            id="ed-finals"
            type="text"
            value={draft.finalsText}
            onChange={(e) => onChange({ ...draft, finalsText: e.target.value })}
            placeholder="q1"
            className="w-full rounded-[var(--radius-sm)] border border-strong bg-surface px-2.5 py-1.5 font-mono text-xs sm:text-sm text-primary"
          />
        </div>
      </div>

      {/* Editable transition matrix */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-secondary">
            Editable Transition Function δ{' '}
            <span className="font-normal text-text-muted">
              (cells accept comma-separated targets{draft.kind === 'ENFA' ? ', including ε column' : ''})
            </span>
          </span>
        </div>

        <div role="region" aria-label="Edit transitions" tabIndex={0} className="toc-scroll w-full overflow-x-auto rounded-[var(--radius-md)] border border-subtle bg-surface">
          <table className="w-full border-collapse text-xs sm:text-sm font-mono">
            <thead className="bg-muted text-secondary">
              <tr>
                <th className="border-b border-subtle px-3 py-2 text-left">δ</th>
                {columns.map((sym) => (
                  <th
                    key={sym}
                    className="border-b border-subtle px-2.5 py-2 text-center"
                  >
                    {sym}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle">
              {states.map((state) => (
                <tr key={state}>
                  <th
                    scope="row"
                    className="px-3 py-1.5 text-left font-semibold text-primary whitespace-nowrap"
                  >
                    {state}
                  </th>
                  {columns.map((sym) => (
                    <td key={sym} className="px-2 py-1.5">
                      <input
                        type="text"
                        aria-label={`Transition from ${state} on ${sym}`}
                        value={draft.table[state]?.[sym] ?? ''}
                        onChange={(e) => updateCell(state, sym, e.target.value)}
                        placeholder={draft.kind === 'DFA' ? 'q0' : 'q0, q1'}
                        className="w-full min-w-20 rounded-[var(--radius-sm)] border border-subtle bg-elevated px-2 py-1 text-center font-mono text-xs text-primary focus:border-accent"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      </details>
      {/* Validation feedback */}
      {validation.errors.length > 0 && (
        <Alert tone="reject" title="Validation Errors">
          <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
            {validation.errors.map((err, i) => (
              <li key={i}>{err.message}</li>
            ))}
          </ul>
        </Alert>
      )}

      {validation.errors.length === 0 && validation.warnings.length > 0 && (
        <Alert tone="warn" title="Machine Warnings (Implicit Dead State / Notes)">
          <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm">
            {validation.warnings.slice(0, 4).map((w, i) => (
              <li key={i}>{w.message}</li>
            ))}
            {validation.warnings.length > 4 && (
              <li>...and {validation.warnings.length - 4} more missing transition warning(s).</li>
            )}
          </ul>
        </Alert>
      )}
    </div>
  );
}
