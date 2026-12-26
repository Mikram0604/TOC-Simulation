import {
  EPSILON,
  type Automaton,
  type SimulationResult,
  type SimulationStep,
} from '../automaton';
import {
  formatStateSet,
  getTransitionTargets,
  validateAutomaton,
} from './automaton';

export interface RunAutomatonOptions {
  maxSteps?: number;
  maxInputLength?: number;
}

export function computeEpsilonClosure(
  automaton: Automaton,
  seedStates: string[]
): {
  closure: string[];
  edges: Array<{ from: string; to: string }>;
} {
  const stateOrder = new Map(automaton.states.map((s, i) => [s, i]));
  const visited = new Set<string>(seedStates);
  const queue = [...seedStates];
  const edges: Array<{ from: string; to: string }> = [];
  const seenEdges = new Set<string>();

  while (queue.length > 0) {
    const current = queue.shift()!;
    const epsTargets = getTransitionTargets(automaton, current, EPSILON);
    for (const next of epsTargets) {
      const edgeKey = `${current}->${next}`;
      if (!seenEdges.has(edgeKey)) {
        seenEdges.add(edgeKey);
        edges.push({ from: current, to: next });
      }
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  const closure = Array.from(visited).sort(
    (a, b) => (stateOrder.get(a) ?? 9999) - (stateOrder.get(b) ?? 9999) || a.localeCompare(b)
  );

  return { closure, edges };
}

function formatID(states: string[], remaining: string, isDfa: boolean, order: string[]): string {
  const remLabel = remaining.length === 0 ? EPSILON : remaining;
  if (isDfa) {
    const sLabel = states.length === 0 ? '∅' : states[0]!;
    return `(${sLabel}, ${remLabel})`;
  }
  return `(${formatStateSet(states, order)}, ${remLabel})`;
}

export function runAutomaton(
  automaton: Automaton,
  input: string,
  options: RunAutomatonOptions = {}
): SimulationResult {
  const maxSteps = options.maxSteps ?? 2000;
  const maxInputLength = options.maxInputLength ?? 500;
  const validation = validateAutomaton(automaton);

  if (!validation.valid) {
    return {
      accepted: false,
      haltedReason: 'invalid-input',
      reason: `Automaton has validation errors: ${validation.errors[0]?.message ?? 'invalid definition'}`,
      steps: [],
      finalStates: [],
      truncated: false,
      validation,
    };
  }

  if (input.length > maxInputLength) {
    return {
      accepted: false,
      haltedReason: 'invalid-input',
      reason: `Input length (${input.length}) exceeds the safety limit of ${maxInputLength} symbols.`,
      steps: [],
      finalStates: [],
      truncated: true,
      validation,
    };
  }

  const alphaSet = new Set(automaton.alphabet);
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (!alphaSet.has(ch)) {
      return {
        accepted: false,
        haltedReason: 'invalid-input',
        reason: `Input symbol "${ch}" at index ${i} is not in alphabet Σ = {${automaton.alphabet.join(', ')}}.`,
        steps: [],
        finalStates: [],
        truncated: false,
        validation,
      };
    }
  }

  const isDfa = automaton.kind === 'DFA';
  const isEnfa = automaton.kind === 'ENFA';
  const finalSet = new Set(automaton.finals);
  const steps: SimulationStep[] = [];

  // Step 0: initial configuration
  let activeStates: string[];
  let initEpsEdges: Array<{ from: string; to: string }> = [];
  let initFormal: string;
  let initNarration: string;

  if (isEnfa) {
    const epsRes = computeEpsilonClosure(automaton, [automaton.start]);
    activeStates = epsRes.closure;
    initEpsEdges = epsRes.edges;
    initFormal = `ε-closure({${automaton.start}}) = ${formatStateSet(activeStates, automaton.states)}`;
    initNarration =
      initEpsEdges.length > 0
        ? `Start at ${automaton.start} and take ε-transitions to reach initial active set ${formatStateSet(activeStates, automaton.states)}.`
        : `Start at ${automaton.start}; no outgoing ε-transitions, so initial active set is {${automaton.start}}.`;
  } else {
    activeStates = [automaton.start];
    initFormal = isDfa ? `q_start = ${automaton.start}` : `S₀ = {${automaton.start}}`;
    initNarration = `Initialize machine at start state ${automaton.start}${
      input.length === 0 ? ' with empty input ε.' : ` to process "${input}".`
    }`;
  }

  if (initEpsEdges.length && maxSteps > 1) {
    steps.push({
      stepIndex: 0, symbolRead: null, inputIndex: 0, remainingInput: input,
      previousStates: [], currentStates: [automaton.start], movedStates: [automaton.start],
      traversedEdges: [], epsilonEdges: [], formalTransition: 'Start at ' + automaton.start,
      instantaneousDescription: formatID([automaton.start], input, false, automaton.states),
      narration: 'Start here. Next, follow all ε arrows without reading a symbol.',
    });
  }
  steps.push({
    stepIndex: steps.length,
    symbolRead: null,
    inputIndex: 0,
    remainingInput: input,
    previousStates: [],
    currentStates: activeStates,
    movedStates: [automaton.start],
    traversedEdges: [],
    epsilonEdges: initEpsEdges,
    formalTransition: initFormal,
    instantaneousDescription: formatID(activeStates, input, isDfa, automaton.states),
    narration: initNarration,
  });

  let truncated = false;
  let enteredDead = false;

  for (let i = 0; i < input.length; i++) {
    if (steps.length >= maxSteps) {
      truncated = true;
      break;
    }

    const symbol = input[i]!;
    const prevStates = activeStates;
    const prevRem = input.slice(i);
    const nextRem = input.slice(i + 1);

    if (isDfa) {
      const current = prevStates[0];
      if (!current) {
        // Already in implicit dead state
        steps.push({
          stepIndex: steps.length,
          symbolRead: symbol,
          inputIndex: i + 1,
          remainingInput: nextRem,
          previousStates: [],
          currentStates: [],
          movedStates: [],
          traversedEdges: [],
          epsilonEdges: [],
          formalTransition: `δ(∅, ${symbol}) = ∅`,
          instantaneousDescription: `${formatID([], prevRem, true, automaton.states)} ⊢ ${formatID([], nextRem, true, automaton.states)}`,
          narration: `Machine remains in the implicit dead state ∅ on symbol "${symbol}".`,
          enteredImplicitDead: true,
        });
        activeStates = [];
        enteredDead = true;
        continue;
      }

      const targets = getTransitionTargets(automaton, current, symbol);
      if (targets.length === 0) {
        steps.push({
          stepIndex: steps.length,
          symbolRead: symbol,
          inputIndex: i + 1,
          remainingInput: nextRem,
          previousStates: prevStates,
          currentStates: [],
          movedStates: [],
          traversedEdges: [],
          epsilonEdges: [],
          formalTransition: `δ(${current}, ${symbol}) = ∅`,
          instantaneousDescription: `${formatID(prevStates, prevRem, true, automaton.states)} ⊢ ${formatID([], nextRem, true, automaton.states)}`,
          narration: `No transition defined for (${current}, ${symbol}); machine enters the implicit dead state ∅.`,
          enteredImplicitDead: true,
        });
        activeStates = [];
        enteredDead = true;
        continue;
      }

      const nextState = targets[0]!;
      activeStates = [nextState];
      steps.push({
        stepIndex: steps.length,
        symbolRead: symbol,
        inputIndex: i + 1,
        remainingInput: nextRem,
        previousStates: prevStates,
        currentStates: activeStates,
        movedStates: activeStates,
        traversedEdges: [{ from: current, symbol, to: nextState }],
        epsilonEdges: [],
        formalTransition: `δ(${current}, ${symbol}) = ${nextState}`,
        instantaneousDescription: `${formatID(prevStates, prevRem, true, automaton.states)} ⊢ ${formatID(activeStates, nextRem, true, automaton.states)}`,
        narration: `Read "${symbol}" in ${current} and transition to ${nextState}.`,
      });
    } else {
      // NFA or ε-NFA
      const movedSet = new Set<string>();
      const traversedEdges: Array<{ from: string; symbol: string; to: string }> = [];
      for (const s of prevStates) {
        const targets = getTransitionTargets(automaton, s, symbol);
        for (const dest of targets) {
          movedSet.add(dest);
          traversedEdges.push({ from: s, symbol, to: dest });
        }
      }

      const stateOrder = new Map(automaton.states.map((s, idx) => [s, idx]));
      const movedStates = Array.from(movedSet).sort(
        (a, b) => (stateOrder.get(a) ?? 9999) - (stateOrder.get(b) ?? 9999) || a.localeCompare(b)
      );

      let nextStates = movedStates;
      let epsEdges: Array<{ from: string; to: string }> = [];

      if (isEnfa) {
        const epsRes = computeEpsilonClosure(automaton, movedStates);
        nextStates = epsRes.closure;
        epsEdges = epsRes.edges;
      }

      const prevFmt = formatStateSet(prevStates, automaton.states);
      const movedFmt = formatStateSet(movedStates, automaton.states);
      const nextFmt = formatStateSet(nextStates, automaton.states);

      const formalTransition = isEnfa
        ? `ε-closure(δ(${prevFmt}, ${symbol})) = ε-closure(${movedFmt}) = ${nextFmt}`
        : `δ(${prevFmt}, ${symbol}) = ${nextFmt}`;

      const narration =
        movedStates.length === 0
          ? `Read "${symbol}" from ${prevFmt}: no active branch has a "${symbol}" transition (all branches die -> ∅).`
          : isEnfa && epsEdges.length > 0
            ? `Read "${symbol}" from ${prevFmt} to reach ${movedFmt}, then follow ε-transitions to ${nextFmt}.`
            : `Read "${symbol}" from ${prevFmt} across ${traversedEdges.length} transition(s) to reach ${nextFmt}.`;

      activeStates = nextStates;
      steps.push({
        stepIndex: steps.length,
        symbolRead: symbol,
        inputIndex: i + 1,
        remainingInput: nextRem,
        previousStates: prevStates,
        currentStates: activeStates,
        movedStates,
        traversedEdges,
        epsilonEdges: epsEdges,
        formalTransition,
        instantaneousDescription: `${formatID(prevStates, prevRem, false, automaton.states)} ⊢ ${formatID(activeStates, nextRem, false, automaton.states)}`,
        narration,
      });
    }
  }

  if (truncated) {
    return {
      accepted: false,
      haltedReason: 'step-limit',
      reason: `Simulation stopped at the step cap (${maxSteps} steps).`,
      steps,
      finalStates: activeStates,
      truncated: true,
      validation,
    };
  }

  const acceptingReached = activeStates.filter((s) => finalSet.has(s));
  const accepted = acceptingReached.length > 0;
  const finalsFmt = formatStateSet(automaton.finals, automaton.states);

  let reason: string;
  if (isDfa) {
    if (enteredDead && activeStates.length === 0) {
      reason = `Rejected: machine entered the implicit dead state ∅, which is not in F = ${finalsFmt}.`;
    } else {
      const endState = activeStates[0] ?? '∅';
      reason = accepted
        ? `Accepted: after consuming the entire input, the DFA halted in ${endState} ∈ F = ${finalsFmt}.`
        : `Rejected: after consuming the entire input, the DFA halted in ${endState} ∉ F = ${finalsFmt}.`;
    }
  } else if (isEnfa) {
    const activeFmt = formatStateSet(activeStates, automaton.states);
    reason = accepted
      ? `Accepted: after final ε-closure, active states ${activeFmt} include accepting state(s) ${formatStateSet(acceptingReached, automaton.states)} ⊆ F = ${finalsFmt}.`
      : `Rejected: after final ε-closure, active states ${activeFmt} share no states with F = ${finalsFmt}.`;
  } else {
    const activeFmt = formatStateSet(activeStates, automaton.states);
    reason = accepted
      ? `Accepted: at least one computation branch ended in an accepting state (${formatStateSet(acceptingReached, automaton.states)} ⊆ F = ${finalsFmt}).`
      : `Rejected: no computation branch ended in F = ${finalsFmt} (final active states: ${activeFmt}).`;
  }

  return {
    accepted,
    haltedReason: enteredDead && activeStates.length === 0 ? 'dead-state' : 'end-of-input',
    reason,
    steps,
    finalStates: activeStates,
    truncated: false,
    validation,
  };
}
