import type { Automaton, AutomatonTransition, SimulationResult } from '../automaton';
import { runAutomaton } from './simulator';

export interface TextSearchMatch {
  startIndex: number;
  endIndex: number;
  matchedText: string;
}

export interface TextSearchResult {
  dfa: Automaton;
  simulation: SimulationResult;
  matches: TextSearchMatch[];
  prefixMatchedPerStep: number[];
}

export function buildTextSearchDfa(
  pattern: string,
  alphabetInput?: string[]
): Automaton {
  const chars = Array.from(new Set(pattern.split('')));
  const alphabet =
    alphabetInput && alphabetInput.length > 0
      ? Array.from(new Set([...alphabetInput, ...chars]))
      : chars.length > 0
        ? chars
        : ['a', 'b'];

  const m = pattern.length;
  const states = Array.from({ length: m + 1 }, (_, i) => `q${i}`);
  const transitions: AutomatonTransition[] = [];

  for (let k = 0; k <= m; k++) {
    for (const ch of alphabet) {
      const candidate = pattern.slice(0, k) + ch;
      let nextK = Math.min(m, k + 1);
      while (nextK > 0) {
        const prefix = pattern.slice(0, nextK);
        if (candidate.endsWith(prefix)) break;
        nextK--;
      }
      transitions.push({
        from: `q${k}`,
        symbol: ch,
        to: [`q${nextK}`],
      });
    }
  }

  return {
    id: `text-search-${pattern}`,
    name: `Text Search DFA for "${pattern}"`,
    kind: 'DFA',
    states,
    alphabet,
    start: 'q0',
    finals: [`q${m}`],
    transitions,
  };
}

export function runTextSearch(
  text: string,
  pattern: string,
  alphabetInput?: string[]
): TextSearchResult {
  const extraAlpha = Array.from(new Set([...text.split(''), ...pattern.split('')]));
  const alphabet =
    alphabetInput && alphabetInput.length > 0
      ? Array.from(new Set([...alphabetInput, ...extraAlpha]))
      : extraAlpha.length > 0
        ? extraAlpha
        : ['a', 'b'];

  const dfa = buildTextSearchDfa(pattern, alphabet);
  const simulation = runAutomaton(dfa, text);
  const finalState = `q${pattern.length}`;
  const matches: TextSearchMatch[] = [];
  const prefixMatchedPerStep: number[] = [];

  for (const step of simulation.steps) {
    const st = step.currentStates[0] ?? 'q0';
    const k = Number(st.slice(1)) || 0;
    prefixMatchedPerStep.push(k);
    if (step.stepIndex > 0 && st === finalState && pattern.length > 0) {
      const endIndex = step.inputIndex - 1;
      const startIndex = endIndex - pattern.length + 1;
      matches.push({
        startIndex,
        endIndex,
        matchedText: text.slice(startIndex, endIndex + 1),
      });
    }
  }

  return {
    dfa,
    simulation,
    matches,
    prefixMatchedPerStep,
  };
}
