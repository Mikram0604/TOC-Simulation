import {
  EPSILON,
  type Automaton,
  type AutomatonDraft,
  type AutomatonTransition,
  type ValidationIssue,
  type ValidationResult,
} from '../automaton';

export function parseCommaList(text: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of text.split(',')) {
    const trimmed = raw.trim();
    if (trimmed.length > 0 && !seen.has(trimmed)) {
      seen.add(trimmed);
      out.push(trimmed);
    }
  }
  return out;
}

export function formatStateSet(states: string[], order?: string[]): string {
  if (states.length === 0) return '∅';
  const unique = Array.from(new Set(states));
  if (order) {
    const idx = new Map(order.map((s, i) => [s, i]));
    unique.sort((a, b) => (idx.get(a) ?? 9999) - (idx.get(b) ?? 9999) || a.localeCompare(b));
  }
  if (unique.length === 1) return `{${unique[0]}}`;
  return `{${unique.join(', ')}}`;
}

export function getTransitionTargets(
  automaton: Automaton,
  from: string,
  symbol: string
): string[] {
  const targets: string[] = [];
  const seen = new Set<string>();
  for (const t of automaton.transitions) {
    if (t.from === from && t.symbol === symbol) {
      for (const dest of t.to) {
        if (!seen.has(dest)) {
          seen.add(dest);
          targets.push(dest);
        }
      }
    }
  }
  return targets;
}

export function automatonToDraft(automaton: Automaton): AutomatonDraft {
  const columns =
    automaton.kind === 'ENFA'
      ? [...automaton.alphabet, EPSILON]
      : [...automaton.alphabet];

  const table: Record<string, Record<string, string>> = {};
  for (const state of automaton.states) {
    table[state] = {};
    for (const sym of columns) {
      const targets = getTransitionTargets(automaton, state, sym);
      table[state][sym] = targets.join(', ');
    }
  }

  return {
    id: automaton.id,
    name: automaton.name,
    kind: automaton.kind,
    statesText: automaton.states.join(', '),
    alphabetText: automaton.alphabet.join(', '),
    start: automaton.start,
    finalsText: automaton.finals.join(', '),
    table,
  };
}

export function validateAutomaton(automaton: Automaton): ValidationResult {
  const errors: ValidationIssue[] = [];
  const warnings: ValidationIssue[] = [];

  const stateSet = new Set(automaton.states);
  const alphaSet = new Set(automaton.alphabet);

  if (automaton.states.length === 0) {
    errors.push({
      severity: 'error',
      code: 'EMPTY_STATES',
      message: 'State set Q cannot be empty.',
    });
  }

  if (automaton.alphabet.length === 0) {
    errors.push({
      severity: 'error',
      code: 'EMPTY_ALPHABET',
      message: 'Input alphabet Σ cannot be empty.',
    });
  }

  if (alphaSet.has(EPSILON)) {
    errors.push({
      severity: 'error',
      code: 'EPSILON_IN_ALPHABET',
      message: `Symbol "${EPSILON}" is reserved for ε-transitions and cannot belong to alphabet Σ.`,
    });
  }

  for (const sym of automaton.alphabet) {
    if (sym.length !== 1) {
      errors.push({
        severity: 'error',
        code: 'MULTI_CHAR_SYMBOL',
        symbol: sym,
        message: `Alphabet symbol "${sym}" has length ${sym.length}; enter one character per symbol.`,
      });
    }
  }

  if (!automaton.start || !stateSet.has(automaton.start)) {
    errors.push({
      severity: 'error',
      code: 'INVALID_START',
      state: automaton.start,
      message: `Start state "${automaton.start || '(empty)'}" must belong to Q.`,
    });
  }

  for (const f of automaton.finals) {
    if (!stateSet.has(f)) {
      errors.push({
        severity: 'error',
        code: 'INVALID_FINAL',
        state: f,
        message: `Accepting state "${f}" does not belong to Q.`,
      });
    }
  }

  // Merge duplicate (from, symbol) rows to validate effective transition function
  const grouped = new Map<string, string[]>();
  for (const t of automaton.transitions) {
    if (!stateSet.has(t.from)) {
      errors.push({
        severity: 'error',
        code: 'UNKNOWN_SOURCE_STATE',
        state: t.from,
        message: `Transition source state "${t.from}" is not in Q.`,
      });
    }

    const isEpsilon = t.symbol === EPSILON;
    if (isEpsilon && automaton.kind !== 'ENFA') {
      errors.push({
        severity: 'error',
        code: 'EPSILON_NOT_ALLOWED',
        state: t.from,
        symbol: t.symbol,
        message: `ε-transition from "${t.from}" is only allowed in an ε-NFA (current mode: ${automaton.kind}).`,
      });
    } else if (!isEpsilon && !alphaSet.has(t.symbol)) {
      errors.push({
        severity: 'error',
        code: 'SYMBOL_NOT_IN_ALPHABET',
        state: t.from,
        symbol: t.symbol,
        message: `Transition symbol "${t.symbol}" from "${t.from}" is not in alphabet Σ.`,
      });
    }

    for (const dest of t.to) {
      if (!stateSet.has(dest)) {
        errors.push({
          severity: 'error',
          code: 'UNKNOWN_TARGET_STATE',
          state: dest,
          symbol: t.symbol,
          message: `Transition target "${dest}" from (${t.from}, ${t.symbol}) is not in Q.`,
        });
      }
    }

    const key = `${t.from}\u0000${t.symbol}`;
    const list = grouped.get(key) ?? [];
    for (const dest of t.to) {
      if (!list.includes(dest)) list.push(dest);
    }
    grouped.set(key, list);
  }

  let usesImplicitDeadState = false;

  if (automaton.kind === 'DFA') {
    for (const state of automaton.states) {
      for (const sym of automaton.alphabet) {
        const key = `${state}\u0000${sym}`;
        const targets = grouped.get(key) ?? [];
        if (targets.length > 1) {
          errors.push({
            severity: 'error',
            code: 'DFA_NONDETERMINISTIC',
            state,
            symbol: sym,
            message: `DFA transition δ(${state}, ${sym}) has ${targets.length} targets (${targets.join(', ')}); a DFA allows at most 1 target.`,
          });
        } else if (targets.length === 0) {
          usesImplicitDeadState = true;
          warnings.push({
            severity: 'warning',
            code: 'DFA_IMPLICIT_DEAD_STATE',
            state,
            symbol: sym,
            message: `Missing transition δ(${state}, ${sym}): treated as going to an implicit dead (trap) state ∅.`,
          });
        }
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    usesImplicitDeadState,
  };
}

export function buildAutomaton(draft: AutomatonDraft): {
  automaton: Automaton;
  validation: ValidationResult;
} {
  const states = parseCommaList(draft.statesText);
  const alphabet = parseCommaList(draft.alphabetText);
  const finals = parseCommaList(draft.finalsText);
  const start = draft.start.trim() || states[0] || '';

  const columns = draft.kind === 'ENFA' ? [...alphabet, EPSILON] : [...alphabet];
  const transitions: AutomatonTransition[] = [];

  for (const state of states) {
    const row = draft.table[state] ?? {};
    for (const sym of columns) {
      const cellText = row[sym] ?? '';
      const targets = parseCommaList(cellText);
      if (targets.length > 0) {
        transitions.push({
          from: state,
          symbol: sym,
          to: targets,
        });
      }
    }
  }

  const automaton: Automaton = {
    id: draft.id,
    name: draft.name,
    kind: draft.kind,
    states,
    alphabet,
    start,
    finals,
    transitions,
  };

  return {
    automaton,
    validation: validateAutomaton(automaton),
  };
}
