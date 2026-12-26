/**
 * Shared Finite Automaton Contract
 *
 * Common input/output types reusable across all 5 TOC modules.
 * EPSILON ('ε') is strictly a transition label, never an alphabet symbol.
 */

export const EPSILON = 'ε' as const;

export type AutomatonKind = 'DFA' | 'NFA' | 'ENFA';

export interface AutomatonTransition {
  from: string;
  symbol: string;
  to: string[];
}

export interface Automaton {
  id?: string;
  name?: string;
  kind: AutomatonKind;
  states: string[];
  alphabet: string[];
  start: string;
  finals: string[];
  transitions: AutomatonTransition[];
  /** Optional dead/trap state name for visual labeling */
  trapState?: string;
}

/**
 * Editable form representation before building/validating into an Automaton.
 * `table[state][symbol]` holds a comma-separated list of target states.
 */
export interface AutomatonDraft {
  id?: string;
  name?: string;
  kind: AutomatonKind;
  statesText: string;
  alphabetText: string;
  start: string;
  finalsText: string;
  /** Map from state -> symbol (or EPSILON) -> comma-separated target state string */
  table: Record<string, Record<string, string>>;
}

export interface ValidationIssue {
  severity: 'error' | 'warning';
  code: string;
  message: string;
  state?: string;
  symbol?: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
  /** True when DFA has missing transitions treated as an implicit dead state */
  usesImplicitDeadState: boolean;
}

export interface SimulationStep {
  stepIndex: number;
  /** Symbol consumed to arrive at this step (null for initial configuration) */
  symbolRead: string | null;
  /** Position in the input string already consumed (0..input.length) */
  inputIndex: number;
  /** Remaining input suffix */
  remainingInput: string;
  /** Active states before applying this symbol's transition */
  previousStates: string[];
  /** Active states after transition (and ε-closure if ε-NFA) */
  currentStates: string[];
  /** States reached directly by δ before ε-closure */
  movedStates: string[];
  /** Edges traversed during the move step */
  traversedEdges: Array<{ from: string; symbol: string; to: string }>;
  /** ε-edges traversed during ε-closure */
  epsilonEdges: Array<{ from: string; to: string }>;
  /** Formal transition notation, e.g. δ(q0, 0) = q1 or δ({q0,q1}, a) = {q1,q2} */
  formalTransition: string;
  /** Instantaneous description, e.g. (q0, 0101) ⊢ (q1, 101) */
  instantaneousDescription: string;
  /** Plain-English explanation of this step */
  narration: string;
  /** True if machine transitioned into an implicit dead state */
  enteredImplicitDead?: boolean;
}

export interface SimulationResult {
  accepted: boolean;
  haltedReason: 'end-of-input' | 'step-limit' | 'invalid-input' | 'dead-state';
  reason: string;
  steps: SimulationStep[];
  finalStates: string[];
  truncated: boolean;
  validation: ValidationResult;
}
