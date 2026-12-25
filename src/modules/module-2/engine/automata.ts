import { budget, StepLimit } from './limits';

export type Mode = 'N' | 'E';

export interface DFA {
  states: string[];
  start: string;
  accept: string[];
  alphabet: string[];
  delta: Record<string, Record<string, string>>;
}

export interface Point {
  x: number;
  y: number;
}

export interface Edge {
  from: number;
  to: number;
  c: string;
  bend?: number;
  mark?: number;
  title?: string;
  detail?: string;
  part?: string;
  lower?: boolean;
  curve?: number;
}

export interface Graph {
  s: number;
  nodes: (Point | number)[];
  edges: Edge[];
  final: number[];
  alphabet: string[];
}

export interface Beat {
  title?: string;
  detail?: string;
  hot?: number[];
  focus?: number[];
  last?: number;
  first?: number;
  mark?: number;
  piece?: string;
  complete?: boolean;
}

export interface Frame {
  title: string;
  detail: string;
  live: number[];
  pos: number;
  hot: number[];
  done?: boolean;
  ok?: boolean;
  partial?: boolean;
  read?: number | null;
  blocked?: boolean;
  single?: boolean;
  trail?: number[];
  mark?: number;
  missing?: number;
  repair?: string;
  remaining?: string;
}

interface Fragment {
  label: string;
  kind: string;
  first: number;
  last: number;
  s: number;
  t: number;
  detail: string;
}

export interface Machine extends Graph {
  nodes: Point[];
  mode: Mode;
  width: number;
  height: number;
  dfa: DFA;
  sets?: number[][];
  reference?: DFA;
  steps?: Fragment[];
  beats?: Beat[];
  re?: string;
  symbols?: (string | null)[];
  easy?: boolean;
  compact?: boolean;
}

type Tree = ({
  op: 'literal';
  value: string;
} | {
  op: 'star';
  a: Tree;
} | {
  op: 'union' | 'concat';
  a: Tree;
  b: Tree;
}) & {
  w?: number;
  h?: number;
  label?: string;
};

interface Position {
  first: Set<number>;
  last: Set<number>;
  empty: boolean;
}

interface RouteNode {
  q: number;
  pos: number;
  via?: number;
  prev: RouteNode | null;
}

interface Search {
  end: RouteNode;
  ok: boolean;
  rest: number[];
}

// Independent position automaton from first, last and follow sets.
// Each nonempty literal occurrence owns a position, even for repeated letters.

function verifyPositions(ast: Tree, dfa: DFA) {
  const symbols: (string | null)[] = [null],
    follow: Set<number>[] = [new Set()],
    merge = (a: Set<number>, b: Set<number>) => new Set([...a, ...b]);
  function connect(end: Set<number>, start: Set<number>) {
    for (const i of end) for (const j of start) follow[i].add(j);
  }
  function analyze(n: Tree): Position {
    if (n.op === 'literal') {
      const positions = new Set<number>();
      if (n.value !== 'ε' && n.value !== '∅') {
        positions.add(symbols.length);
        symbols.push(n.value);
        follow.push(new Set());
      }
      return {
        first: positions,
        last: positions,
        empty: n.value === 'ε'
      };
    }
    const a = analyze(n.a);
    if (n.op === 'star') {
      connect(a.last, a.first);
      return {
        ...a,
        empty: true
      };
    }
    const b = analyze(n.b);
    if (n.op === 'union') return {
      first: merge(a.first, b.first),
      last: merge(a.last, b.last),
      empty: a.empty || b.empty
    };
    connect(a.last, b.first);
    return {
      first: a.empty ? merge(a.first, b.first) : a.first,
      last: b.empty ? merge(a.last, b.last) : b.last,
      empty: a.empty && b.empty
    };
  }
  const info = analyze(ast);
  follow[0] = info.first;
  const queue: [string, number[]][] = [[dfa.start, [0]]],
    seen = new Set();
  for (let h = 0; h < queue.length; h++) {
    const [q, active] = queue[h],
      key = JSON.stringify([q, active]);
    if (seen.has(key)) continue;
    if (seen.size >= 4096) throw new StepLimit();
    seen.add(key);
    const expected = active.some(i => i === 0 ? info.empty : info.last.has(i));
    if (expected !== dfa.accept.includes(q)) throw Error('Independent position check failed. No result published.');
    for (const c of dfa.alphabet) {
      const targets = new Set<number>();
      for (const i of active) for (const j of follow[i]) if (symbols[j] === c) targets.add(j);
      queue.push([dfa.delta[q][c], [...targets].sort((a, b) => a - b)]);
    }
  }
  return {
    symbols,
    follow,
    info,
    checkedPairs: seen.size
  };
}

export function compileRE(source: string, supplied?: string[], tokenCap = 100, stateCap = 24) {
  const tokens = [...source].filter(x => !/\s/u.test(x));
  if (source.length > 12000) throw new StepLimit();
  if (tokens.length > tokenCap || !tokens.length) throw Error("Enter 1–" + tokenCap + " tokens. Use ε for the empty word.");
  let i = 0,
    depth = 0;
  const MAX_DEPTH = 256;
  const symbols = new Set<string>();
  function atom(): Tree {
    const t = tokens[i++];
    if (t === '(') {
      if (++depth > MAX_DEPTH) throw new StepLimit();
      const n = union();
      depth--;
      if (tokens[i++] !== ')') throw Error("Missing closing parenthesis");
      return n;
    }
    if (!t || '+*)|'.includes(t)) throw Error("Expected a symbol at token " + i);
    if (!/^[\p{L}\p{N}∅]$/u.test(t)) throw Error("Unsupported token " + t + " at " + i);
    if (t !== 'ε' && t !== '∅') symbols.add(t);
    return {
      op: 'literal',
      value: t
    };
  }
  function repeat(): Tree {
    let n = atom();
    while (tokens[i] === '*') {
      i++;
      n = {
        op: 'star',
        a: n
      };
    }
    return n;
  }
  function seq(): Tree {
    let n = repeat();
    while (i < tokens.length && !'+|)'.includes(tokens[i])) n = {
      op: 'concat',
      a: n,
      b: repeat()
    };
    return n;
  }
  function union(): Tree {
    let n = seq();
    while (['+', '|'].includes(tokens[i])) {
      i++;
      n = {
        op: 'union',
        a: n,
        b: seq()
      };
    }
    return n;
  }
  const ast = union();
  if (i !== tokens.length) throw Error("Unexpected token " + (i + 1));
  const alphabet = supplied || [...symbols].sort();
  if (alphabet.length > 16) throw Error("At most 16 symbols");
  const nodes: Point[] = [],
    edges: Edge[] = [],
    steps: Fragment[] = [];
  function point(x: number, y: number) {
    return nodes.push({
      x,
      y
    }) - 1;
  }
  function link(from: number, to: number, c = 'ε', bend = 0) {
    edges.push({
      from,
      to,
      c,
      bend
    });
  }
  function size(n: Tree) {
    if (n.op === 'literal') {
      n.w = 112;
      n.h = 80;
      return;
    }
    size(n.a);
    if (n.op !== 'star') size(n.b);
    const a = n.a as Required<Tree>,
      b = (n.op === 'star' ? n.a : n.b) as Required<Tree>;
    [n.w, n.h] = n.op === 'star' ? [a.w + 184, a.h + 140] : n.op === 'union' ? [Math.max(a.w, b.w) + 184, a.h + b.h + 30] : [a.w + b.w + 92, Math.max(a.h, b.h)];
  }
  function fragment(n: Tree, x: number, y: number): {
    s: number;
    t: number;
  } {
    let s, t, a, b, first, detail;
    const end = x + n.w!;
    if (n.op === 'literal') {
      first = edges.length;
      s = point(x, y);
      t = point(end, y);
      if (n.value !== '∅') link(s, t, n.value);
      detail = n.value === '∅' ? 'No edge connects the endpoints.' : n.value === 'ε' ? 'Move without reading input.' : 'Read ' + n.value + ' to cross this edge.';
    } else if (n.op === 'concat') {
      a = fragment(n.a, x, y);
      b = fragment(n.b, end - n.b.w!, y);
      first = edges.length;
      s = a.s;
      t = b.t;
      link(a.t, b.s);
      detail = 'Join the left exit to the right entry with ε.';
    } else {
      s = point(x, y);
      a = fragment(n.a, x + (n.w! - n.a.w!) / 2, y - (n.op === 'union' ? (n.b.h! + 30) / 2 : 0));
      if (n.op === 'union') b = fragment(n.b, x + (n.w! - n.b.w!) / 2, y + (n.a.h! + 30) / 2);
      t = point(end, y);
      first = edges.length;
      link(s, a.s);
      link(a.t, t);
      if (b) {
        link(s, b.s);
        link(b.t, t);
        detail = 'Split into two alternatives and rejoin their exits.';
      } else {
        link(s, t, 'ε', -n.h! / 2 + 20);
        link(a.t, a.s, 'ε', n.h! / 2 - 20);
        detail = 'The upper bypass allows zero copies. The lower loop repeats the fragment.';
      }
    }
    n.label = n.op === 'literal' ? n.value : n.op === 'star' ? '(' + n.a.label + ')*' : n.op === 'concat' ? n.a.label! + n.b.label! : '(' + n.a.label + '+' + n.b.label + ')';
    steps.push({
      label: n.label,
      kind: n.op,
      first,
      last: edges.length,
      s,
      t,
      detail
    });
    return {
      s,
      t
    };
  }
  size(ast);
  const {
    s,
    t
  } = fragment(ast, 62, ast.h! / 2 + 8);
  const adj = nodes.map(() => new Map<string, number[]>());
  for (const {
    from,
    to,
    c
  } of edges) {
    if (!adj[from].has(c)) adj[from].set(c, []);
    adj[from].get(c)!.push(to);
  }
  function closure(seed: number[]) {
    const set = new Set(seed);
    for (const q of set) for (const t of adj[q].get('ε') || []) set.add(t);
    return [...set].sort((a, b) => a - b);
  }
  const sets: number[][] = [],
    states: string[] = [],
    accept: string[] = [],
    delta: DFA['delta'] = {};
  function intern(set: number[]) {
    let j = sets.findIndex(z => z.join() === set.join());
    if (j < 0) {
      if (sets.length === stateCap) throw new StepLimit();
      j = sets.push(set) - 1;
      states.push('D' + j);
      if (set.includes(t)) accept.push('D' + j);
    }
    return states[j];
  }
  const start = intern(closure([s]));
  for (let j = 0; j < sets.length; j++) {
    const row: Record<string, string> = delta[states[j]] = {};
    for (const c of alphabet) row[c] = intern(closure(sets[j].flatMap(q => adj[q].get(c) || [])));
  }
  const dfa = {
    states,
    start,
    accept,
    alphabet,
    delta
  };
  const check = verifyPositions;
  const pos = check(ast, dfa),
    checkedPairs = pos.checkedPairs;
  return {
    pos,
    nodes,
    edges,
    steps,
    sets,
    s,
    t,
    width: ast.w! + 116,
    height: ast.h! + 16,
    dfa,
    checkedPairs
  };
}

// expression, sources, default method, trial word, contrast/edge word, intuition
export const labs: [string, string, Mode, string, string, string][] = [['(a+b)*abb', '18:4b.i 43:4c', 'N', 'aabb', 'abba', 'Save the last three letters for abb. An a might start that ending or belong to the prefix. Keep both possibilities alive.'], ['(a+b)*aa(a+b)*', '7:3b', 'E', 'baab', 'aba', 'The two stars allow any beginning and ending. Only the two neighbouring a’s are compulsory.'], ['(0+1)01(1+0)', '24:4a.i', 'E', '1010', '1100', 'There are four positions. Pick either bit, read 01, then pick either bit again.'], ['1(0+1)*0', '24:4a.ii', 'E', '1100', '01', 'Reserve 1 at the start and 0 at the end. Skip the loop for the shortest word, 10.'], ['(0+1)*011*', '24:4a.iii', 'E', '1011', '100', 'After any prefix, read 0 and at least one 1. Only the final 1 has its own star.'], ['(a+b)*abb(a+bb)', '1:3b.i', 'E', 'abba', 'abb', 'Read any prefix, then abb. The last fork adds either a or two b’s. Stopping at abb is too early.'], ['ab(a+b)*aab', '1:3b.ii', 'E', 'abaab', 'abab', 'Save ab for the beginning and aab for the end. They cannot share a letter.'], ['(0+1)*1(0+1)', '5:3c', 'E', '110', '101', 'A 1 must have exactly one bit after it. Try a different exit from the loop whenever another 1 appears.'], ['(a+b)*ab', '33:3c.i', 'N', 'bab', 'aba', 'Guess which a starts the last pair. Only a path that reads b and stops exactly at the end wins.'], ['(aa)*+(bb)*', '33:3c.ii', 'N', 'aaaa', 'aabb', 'Choose one side for the whole word. Each side accepts pairs of its own letter. Zero pairs also work.'], ['(0+11)0*1', '36:4b', 'E', '11001', '1111', 'Start with a single 0 or the block 11. Add any zeros, then a compulsory 1.'], ['(0+1)*0(0+1)*0', '38:4c.i', 'N', '010', '10', 'The word must end in 0 and have an earlier 0. The two stars can read different pieces.'], ['ab(a+b)*a', '38:4c.ii', 'N', 'abba', 'ab', 'Read ab first, loop over any middle, then take a final a.'], ['0101+101+011', '7:2a', 'N', '0101', '010', 'The paper gives three words. Treat each as one alternative. A prefix of a listed word is not enough.'], ['a*b*c*', '23:2c', 'E', 'abbc', 'bac', 'The paper gives three ordered blocks. Move to the next block for free. Once you leave a block you cannot go back.'], ['ε', '', 'E', 'ε', 'a', 'The word is empty. An ε arrow gets you to the finish without reading a letter.'], ['a', '', 'N', 'a', 'aa', 'One arrow reads one a. The input must end there.'], ['ab', '', 'E', 'ab', 'ba', 'Finish a before starting b. The connecting ε costs no letter.'], ['a+b', '', 'E', 'b', 'ab', 'A plus between two letters means choose one. You cannot take both branches in sequence.'], ['a*', '', 'E', 'aa', 'ε', 'The shortcut accepts zero copies. The return arrow allows one more a each time.'], ['aa*', '', 'E', 'aa', 'ε', 'The symbol a⁺ stands for one or more copies. Write one required a, then repeat freely.'], ['(a+b)*', '', 'E', 'abba', 'ε', 'Each lap can pick a different letter. Skipping the entire loop accepts the empty word.'], ['∅', '', 'N', 'ε', 'a', 'The empty language accepts no word. Even ε fails. In an ε-NFA the finish is unreachable. In the NFA there is no finish.']];
export const fmt = (q: number) => 'q' + q;
export const names = (a: number[]) => a.length ? '{' + a.map(fmt).join(', ') + '}' : '∅';

function baseMachine(re: string, mode: Mode): Machine {
  if (!/^[a-z0-9ε∅()+* ]+$/.test(re) || re.length > 50) throw Error('Use up to 50 characters with lowercase letters, digits, ε, ∅, ( ), + and *.');
  let raw = compileRE(re, undefined, 50, 128);
  if (!raw.dfa.alphabet.length) raw = compileRE(re, ['a', 'b'], 50, 128);
  const alphabet = raw.dfa.alphabet;
  const {
    symbols,
    follow,
    info
  } = raw.pos;
  if (symbols.length > 17 || raw.nodes.length > 64) throw Error('Choose a smaller diagram with up to 16 letter positions and 64 states.');
  if (mode === 'E') {
    const beats = raw.steps.map(step => {
      const {
        kind,
        first,
        last,
        s,
        t,
        detail
      } = step;
      const c = kind === 'literal' ? step.label : raw.edges[first]?.c;
      return {
        piece: step.label,
        first,
        last,
        s,
        t,
        title: {
          literal: c === '∅' ? 'Leave the gap open' : c === 'ε' ? 'Cross for free' : 'Read ' + c,
          union: 'Choose one path',
          concat: 'Join the pieces',
          star: 'Skip or repeat'
        }[kind],
        detail: detail + ' ' + (kind === 'literal' && c === '∅' ? 'There is no path to the finish.' : kind === 'literal' ? fmt(s) + ' → ' + fmt(t) + '.' : kind === 'concat' ? 'Now read the two pieces in order.' : kind === 'union' ? 'Either branch is enough.' : 'Each lap reads another copy.'),
        focus: [s, t]
      };
    });
    return {
      ...raw,
      mode,
      alphabet,
      beats,
      final: [raw.t]
    };
  }
  const nodes = symbols.map((_, j) => ({
      x: 65 + j * 110,
      y: 0
    })),
    edges: Edge[] = [],
    beats: Beat[] = [],
    final = [...info.last];
  if (info.empty) final.unshift(0);
  for (let j = 0; j < nodes.length; j++) {
    const first = edges.length;
    for (const t of follow[j]) edges.push({
      from: j,
      to: t,
      c: symbols[t]!
    });
    const exits = edges.slice(first).map(e => e.c + ' → ' + fmt(e.to)).join('   ·   ');
    beats.push({
      piece: j ? 'Position ' + j + ' · ' + symbols[j] : 'Start · q0',
      first,
      last: edges.length,
      focus: [j],
      title: j ? 'After ' + symbols[j] + ' at ' + fmt(j) : 'What can we read first?',
      detail: (j ? 'We just used symbol position ' + j + ' of the expression, ignoring operators. ' : 'Start at q0. ') + (exits ? 'Possible next moves are ' + exits + '.' : 'No symbol can follow here.') + (final.includes(j) ? ' We may finish here.' : '')
    });
  }
  const span = Math.max(1, ...edges.map(e => Math.abs(e.from - e.to)));
  const y = 116 + span * 19;
  nodes.forEach(n => n.y = y);
  return {
    alphabet,
    mode,
    s: 0,
    nodes,
    edges,
    beats,
    final,
    width: nodes.at(-1)!.x + 55,
    height: y * 2,
    dfa: raw.dfa,
    symbols
  };
}
export const guidedRE = '(0+1)*1(0+1)';
export const guidedIndex = labs.findIndex(row => row[0] === guidedRE);
labs[guidedIndex][3] = '11';
labs[guidedIndex][4] = '01';
labs[guidedIndex][5] = 'The second bit from the right must be 1. The last bit can be 0 or 1. Everything before those two bits is optional.';

export function subsetRows(m: Graph) {
  const tick = budget(65536);
  const close = (start: number[]) => {
    const seen = new Set(start);
    for (const q of seen) {
      tick();
      for (const e of m.edges) if (e.from === q && e.c === 'ε') seen.add(e.to);
    }
    return [...seen].sort((a, b) => a - b);
  };
  const sets: number[][] = [],
    delta: DFA['delta'] = {},
    accept: string[] = [],
    states: string[] = [];
  function register(xs: number[]) {
    const group = close(xs);
    let i = sets.findIndex(a => a.join() === group.join());
    if (i < 0) {
      if (sets.length >= 256) throw new StepLimit();
      i = sets.push(group) - 1;
      states.push('D' + i);
      if (group.some(q => m.final.includes(q))) accept.push('D' + i);
    }
    return 'D' + i;
  }
  const start = register([m.s]);
  for (let i = 0; i < sets.length; i++) {
    tick();
    const row: Record<string, string> = delta['D' + i] = {};
    for (const c of m.alphabet) row[c] = register(m.edges.filter(e => sets[i].includes(e.from) && e.c === c).map(e => e.to));
  }
  return {
    sets,
    dfa: {
      start,
      states,
      alphabet: m.alphabet,
      delta,
      accept
    }
  };
}

function compactMachine(re: string, raw: Machine) {
  const pieces = [...re.matchAll(/(?:\([a-z0-9ε]+(?:\+[a-z0-9ε]+)*\)|[a-z0-9ε])\*?/g)];
  if (pieces.map(v => v[0]).join('') !== re) return null;
  const nodes: Point[] = [],
    edges: Edge[] = [],
    s = 0;
  const node = (x: number, y = 0) => nodes.push({
    x,
    y
  }) - 1;
  const link = (from: number, to: number, c: string, mark: number, title: string, detail: string, bend = 0) => edges.push({
    from,
    to,
    c,
    mark,
    title,
    detail,
    bend
  });
  let end = node(68),
    final: number[] = [],
    padding = 80;
  for (const [i, p] of pieces.entries()) {
    const star = p[0].endsWith('*'),
      base = star ? p[0].slice(0, -1) : p[0],
      body = base.replace(/[()]/g, ''),
      arms = body.split('+'),
      last = i === pieces.length - 1;
    const offset = p.index + (base.startsWith('(') ? 1 : 0),
      starAt = p.index + base.length;
    if (star && edges.some(e => e.from === end)) {
      const next = node(nodes[end].x + 104);
      link(end, next, 'ε', p.index, 'Start a separate loop', 'The previous loop is finished. Move for free so repeating the new part cannot restart the previous one.');
      end = next;
    }
    const src = end,
      outs = [];
    let letter = offset;
    for (let j = 0; j < arms.length; j++) {
      let q = src;
      const y = (j - (arms.length - 1) / 2) * 108;
      padding = Math.max(padding, Math.abs(y) + (star ? 120 : 62));
      for (let k = 0; k < arms[j].length; k++) {
        const c = arms[j][k],
          to = node(nodes[q].x + 138, y);
        const title = c === 'ε' ? 'Take the empty choice' : arms.length > 1 && !k ? (j ? 'Or read ' : 'Choose ') + c : 'Read the required ' + c;
        const detail = c === 'ε' ? 'This choice adds nothing to the word.' : arms.length > 1 && !k ? 'The + means “or”. ' + (j ? 'Start again at ' + fmt(src) + ' for this alternative.' : 'Take this branch if the next symbol is ' + c + '.') : k ? 'Continue this branch in order.' : 'There is no choice here. The next symbol must be ' + c + '.';
        link(q, to, c, letter++, title, detail);
        q = to;
      }
      outs.push(q);
      letter++;
    }
    if (last && !star) {
      final = outs;
      break;
    }
    if (!star && outs.length === 1) {
      end = outs[0];
      continue;
    }
    end = node(Math.max(...outs.map(q => nodes[q].x)) + 123);
    for (const q of outs) link(q, end, 'ε', base.includes('+') ? p.index + base.indexOf('+') : p.index, 'Finish this ' + (arms.length > 1 ? 'branch' : 'copy'), 'The symbol has already been read. Use ε to reach ' + fmt(end) + ' without using another symbol.');
    if (star) {
      const bend = 90 + (arms.length - 1) * 54;
      link(src, end, 'ε', starAt, 'Zero copies · skip ' + base, 'The star allows zero copies. Go straight to ' + fmt(end) + ' without reading anything.', -bend);
      link(end, src, 'ε', starAt, 'More copies · go back', 'The star also allows another copy. Return to ' + fmt(src) + ' for free, then read ' + (arms.length === 1 ? body : 'one of the choices') + ' again.', bend);
    }
    if (last) final = [end];
  }
  nodes.forEach(n => n.y += padding);
  const m = {
    s,
    nodes,
    edges,
    final,
    width: Math.max(...nodes.map(n => n.x)) + 62,
    height: padding * 2,
    alphabet: raw.alphabet,
    mode: 'E' as const,
    compact: true
  };
  return {
    ...m,
    ...subsetRows(m)
  };
}

function arrowLesson(m: Machine, re: string) {
  const custom = re === guidedRE && m.mode === 'E';
  if (custom) {
    const lines = [['First choice · 0', 'The first bracket says 0 or 1. Draw the upper arrow for 0.'], ['Second choice · 1', 'Go back to the same starting point on the page. The lower arrow is the other choice. We read only one of these bits.'], ['Bring the 0 branch to q3', 'The 0 is already used. An ε arrow takes us to the meeting point for free.'], ['Bring the 1 branch to q3', 'Both choices now end at q3. We can continue in the same way after either bit.'], ['Zero copies · skip the bracket', 'The star lets us skip the whole bracket. For 11 we need both bits later, so we take this free shortcut.'], ['More copies · repeat the bracket', 'For a longer word we may need another bit in the prefix. Return for free, then choose 0 or 1 again.'], ['Now we must read 1', 'This 1 is outside the star. Save it for the second bit from the right. Only one bit will follow.'], ['Last bit · choose 0', 'If the last bit is 0, finish here. The shortest word taking this branch is 10.'], ['Last bit · choose 1', 'If the last bit is 1, finish here instead. This is the branch we use for 11.']];
    m.edges.forEach((e, i) => {
      [e.title, e.detail] = lines[i];
    });
  }
  const letterAt = [...re].map((c, j) => /[a-z0-9]/.test(c) ? j : -1).filter(j => j >= 0);
  const beats: Beat[] = [{
    title: 'Start with q0',
    detail: 'Draw one circle and point an arrow into it. This is where we start, before reading anything.',
    hot: [],
    focus: [m.s],
    last: 0
  }];
  for (const [i, e] of m.edges.entries()) {
    const {
      from,
      to,
      c
    } = e;
    if (m.mode === 'N') {
      e.mark = letterAt[to - 1];
      const other = m.edges.find((v, j) => j < i && v.from === from && v.c === c);
      e.title = from === to ? 'Repeat ' + c : other ? 'Another path for ' + c : from > to ? 'Return for another copy' : 'Read ' + c;
      e.detail = other ? 'The same ' + c + ' can lead to ' + fmt(other.to) + ' or ' + fmt(to) + '. Keep both paths until the rest of the input decides.' : from === to ? 'The star lets us read ' + c + ' again and stay at ' + fmt(to) + '.' : from > to ? 'A star lets this group start again. Read ' + c + ' on the way back.' : from === 0 ? 'This occurrence of ' + c + ' can come first. ' + (to > 1 ? 'Earlier symbols can be skipped or belong to another choice.' : 'It starts the expression.') : 'After ' + fmt(from) + ', this ' + c + ' can come next. ' + (m.final.includes(to) ? 'If the word ends here, this path succeeds.' : 'Continue to the next part.');
    } else if (!m.compact) {
      const stage = m.steps!.find(t => t.first <= i && i < t.last)!;
      e.title = stage.kind === 'literal' ? 'Read ' + c : stage.kind === 'concat' ? 'Connect the two parts' : stage.kind === 'union' ? from === stage.s ? 'Choose a branch' : 'Rejoin the branches' : from === stage.s && to === stage.t ? 'Skip this group' : from > to ? 'Repeat the group' : from === stage.s ? 'Enter the group' : 'Leave the group';
      e.detail = stage.kind === 'literal' ? stage.detail : stage.kind === 'star' ? from > to ? 'The star allows another trip through this part.' : from === stage.s && to === stage.t ? 'A star allows no copies at all.' : 'One copy can be part of a longer word.' : 'Use ε because this connection does not add a symbol to the word.';
      e.part = stage.label;
    }
    beats.push({
      title: e.title,
      detail: e.detail,
      focus: [to],
      hot: [i],
      last: i + 1,
      mark: e.mark,
      piece: e.part
    });
  }
  beats.push({
    title: m.final.length ? 'Mark the finish' : 'No word can finish',
    detail: custom ? 'The final choice can end at q5 or q6. Draw a double circle around both. A path wins only when all the input is used.' : m.final.length ? 'Double circles show where the expression can end. One path must reach one of them with no input left.' : 'The empty language has no accepting path, even for ε.',
    focus: m.final,
    hot: [],
    last: m.edges.length,
    complete: true
  });
  if (m.mode === 'E' && !m.compact) {
    const order = [],
      open = new Set([m.s]),
      pending = new Set(m.edges.map((_, j) => j));
    while (pending.size) {
      const k = [...pending].find(j => open.has(m.edges[j].from)) ?? pending.values().next().value!;
      pending.delete(k);
      open.add(m.edges[k].to);
      order.push(k);
    }
    m.edges = order.map(i => m.edges[i]);
    const sorted = order.map((j, i) => ({
      ...beats[j + 1],
      last: i + 1,
      hot: [i]
    }));
    beats.splice(1, sorted.length, ...sorted);
  }
  m.beats = beats;
  m.re = re;
  return m;
}
export const firstRE = '(a+b)*abb';
labs[0][3] = 'abb';
labs[0][5] = 'Look at the last three letters. They must be a, then b, then b.';
labs[1][5] = 'Find two a’s side by side. Any letters can go before and after them.';
labs[7][5] = 'Look at the last two bits. They must be 10 or 11.';
labs[8][5] = 'The last two letters must be ab. Anything before them is fine.';
labs[11][5] = 'You need two or more zeros. The very last bit must be 0.';
labs[17][5] = 'Read a first. Then read b. Stop there.';

function endingMachine(re: string, mode: Mode, ref: DFA) {
  const free = mode === 'E',
    nodes: Point[] = [],
    edges: Edge[] = [],
    s = 0;
  const dot = (x: number, y: number) => nodes.push({
    x,
    y
  }) - 1;
  const link = (from: number, to: number, c: string, mark: number, title: string, detail: string, bend = 0) => edges.push({
    from,
    to,
    c,
    mark,
    title,
    detail,
    bend
  });
  const y = free ? 167 : 120;
  dot(68, y);
  if (free) {
    dot(170, y - 58);
    dot(170, y + 58);
    dot(276, y - 58);
    dot(276, y + 58);
    dot(383, y);
    link(0, 1, 'ε', 1, 'Choose the top path', 'ε means move without reading a letter. Go up to get ready for a.');
    link(0, 2, 'ε', 3, 'Or choose the bottom path', 'The + means “or”. From q0 we can go down instead. We still have the same letters to read.');
    link(1, 3, 'a', 1, 'Read one a', 'If the next letter is a, use it here. Move from q1 to q3.');
    link(2, 4, 'b', 3, 'Read one b', 'On the lower path, use one b. You choose one path at a time.');
    link(3, 5, 'ε', 2, 'Finish the top path', 'We already read a. Join the paths at q5 without taking another letter.');
    link(4, 5, 'ε', 2, 'Finish the bottom path', 'We already read b. Come to the same circle, q5. Now either choice can lead to abb.');
    link(0, 5, 'ε', 5, 'What if there is nothing before abb?', 'The star allows zero letters. Jump straight from q0 to q5. All three letters of abb are still waiting.', -137);
    link(5, 0, 'ε', 5, 'What if there are more letters?', 'Go back for another a or b. For baabb, read b, come back, read a, then start the ending.', 137);
  } else {
    link(0, 0, 'a', 1, 'An extra a can stay here', 'In aabb the first a is extra. Read it and come back to q0. We still need the ending abb.');
    link(0, 0, 'b', 3, 'An extra b can stay here too', 'The + means a or b. This second loop lets us read an extra b, as in babb. The star means we can go around again, or skip both loops.');
  }
  const start = free ? 5 : 0,
    x = nodes[start].x;
  dot(x + 112, y);
  dot(x + 224, y);
  dot(x + 336, y);
  link(start, start + 1, 'a', 6, 'Start the ending', 'The first letter of abb is a. ' + (free ? 'Read it now.' : 'On a we can stay in the loop or go right. Going right means “try starting abb here”.'));
  link(start + 1, start + 2, 'b', 7, 'Read the first b', 'We have read a. The next letter has to be b. Now we have ab.');
  link(start + 2, start + 3, 'b', 8, 'Read the second b', 'We have ab. One more b makes abb. All the letters must be used up here.');
  const final = [start + 3];
  const m: Machine = {
    dfa: ref,
    re,
    s,
    mode,
    alphabet: ['a', 'b'],
    nodes,
    edges,
    final,
    width: x + 396,
    height: y * 2,
    reference: ref,
    compact: true,
    easy: true
  };
  Object.assign(m, subsetRows(m));
  m.beats = [{
    hot: [],
    focus: [0],
    last: 0,
    title: 'Start with one circle',
    detail: 'A circle is a place we can be. We call it a state. The arrow pointing in says “start here”. q0 is just its name.'
  }, ...edges.map((e, i) => ({
    ...e,
    hot: [i],
    focus: [e.to],
    last: i + 1
  })), {
    hot: [],
    focus: final,
    last: edges.length,
    complete: true,
    title: 'Draw a second ring',
    detail: 'A double circle means “you can finish here”. If even one letter is left, this path has not finished the word.'
  }];
  return m;
}

function simpleStraight(re: string, raw: Machine) {
  const seq = [...re.matchAll(/(?:\([a-z0-9](?:\+[a-z0-9])+\)|[a-z0-9])\*?/g)];
  if (!seq.length || seq.map(v => v[0]).join('') !== re || seq.some((v, i) => i && v[0].endsWith('*') && seq[i - 1][0].endsWith('*'))) return null;
  const nodes = [{
      x: 68,
      y: 120
    }],
    edges: Edge[] = [];
  let i = 0;
  for (const part of seq) {
    const loop = part[0].endsWith('*'),
      chars = [...part[0].matchAll(/[a-z0-9]/g)];
    if (chars.length > 2) return null;
    if (!loop) nodes.push({
      x: 68 + (i + 1) * 145,
      y: 120
    });
    const used = new Set();
    for (const t of chars) {
      const c = t[0];
      if (used.has(c)) continue;
      const alternate = used.size > 0;
      const detail = loop ? 'Read ' + c + ' and come back to this circle. The star lets you do this again or skip it.' : chars.length > 1 ? 'The + gives you a choice. ' + (alternate ? 'You may also read ' : 'One choice is ') + c + '. Either choice moves you one circle ahead.' : edges.some(e => e.from === i && e.c === c) ? 'This ' + c + ' can start the next part. Try going right. Another path can stay in the loop.' : 'The next part says ' + c + '. Read one ' + c + ' and go to ' + fmt(i + 1) + '.';
      edges.push({
        from: i,
        to: loop ? i : i + 1,
        c,
        mark: part.index + t.index,
        lower: !!alternate,
        curve: !loop && chars.length > 1 ? alternate ? 1 : -1 : 0,
        title: loop ? 'Loop on ' + c : alternate ? 'Or read ' + c : 'Read ' + c,
        detail
      });
      used.add(c);
    }
    if (!loop) i++;
  }
  const m: Machine = {
    dfa: raw.dfa,
    nodes,
    edges,
    mode: 'N' as const,
    alphabet: raw.alphabet,
    reference: raw.dfa,
    s: 0,
    final: [i],
    width: 135 + i * 145,
    height: 240,
    compact: true,
    easy: true,
    re
  };
  Object.assign(m, subsetRows(m));
  m.beats = [{
    title: 'Start at q0',
    detail: 'Each circle is called a state. The arrow from outside shows where to start.',
    hot: [],
    focus: [0],
    last: 0
  }, ...edges.map((e, k) => ({
    ...e,
    hot: [k],
    focus: [e.to],
    last: k + 1
  })), {
    title: 'Mark the finish',
    detail: 'Add another ring around ' + fmt(i) + '. We can finish here if no letters are left.',
    hot: [],
    focus: [i],
    last: edges.length,
    complete: true
  }];
  return m;
}

export function machine(input: string, mode: Mode): Machine {
  const re = input.replaceAll(' ', '');
  const raw = baseMachine(input, mode);
  if (re === firstRE) return endingMachine(re, mode, raw.dfa);
  if (mode === 'N') {
    const straight = simpleStraight(re, raw);
    if (straight) return straight;
  }
  const m: Machine = mode === 'E' ? compactMachine(re, raw) || raw : raw;
  m.reference = raw.dfa;
  return arrowLesson(m, re);
}
// Search pairs of state and input position. Visiting a pair once prevents ε cycles.
// A run is a path in the product of the machine and an input position.
// Visiting each pair once is enough, including when ε edges form cycles.

export function guidedRoute(m: Graph, w: string): Search {
  const tick = budget();
  const out = m.nodes.map((): number[] => []);
  const incoming = m.nodes.map((): number[] => []);
  m.edges.forEach((e, i) => {
    out[e.from].push(i);
    incoming[e.to].push(i);
  });
  const queue: RouteNode[] = [{
    q: m.s,
    pos: 0,
    prev: null
  }];
  const visited = new Set([m.s]);
  let winner,
    furthest = 0;
  for (let j = 0; j < queue.length; j++) {
    tick();
    const item = queue[j];
    if (item.pos === w.length && m.final.includes(item.q)) {
      winner = item;
      break;
    }
    for (const i of out[item.q]) {
      const e = m.edges[i];
      if (e.c !== 'ε' && e.c !== w[item.pos]) continue;
      const pos = item.pos + Number(e.c !== 'ε'),
        key = pos * m.nodes.length + e.to;
      if (visited.has(key)) continue;
      visited.add(key);
      furthest = Math.max(furthest, pos);
      queue.push({
        q: e.to,
        pos,
        prev: item,
        via: i
      });
    }
  }
  if (winner) return {
    end: winner,
    ok: true,
    rest: []
  };
  // All reachable branches have now failed. Pick an illustrative one that
  // reads the longest prefix, then needs the fewest symbols and arrows.
  const cost: number[] = m.nodes.map(() => Infinity),
    next = m.nodes.map(() => -1),
    todo: number[] = [];
  for (const q of m.final) {
    cost[q] = 0;
    todo.push(q);
  }
  const weight = m.nodes.length + 1;
  for (let j = 0; j < todo.length; j++) {
    tick();
    const to: number = todo[j];
    for (const k of incoming[to]) {
      const e = m.edges[k],
        score = cost[to] + 1 + (e.c === 'ε' ? 0 : weight);
      if (score >= cost[e.from]) continue;
      cost[e.from] = score;
      next[e.from] = k;
      todo.push(e.from);
    }
  }
  let end: RouteNode | undefined;
  for (const item of queue) if (item.pos === furthest && (!end || cost[item.q] < cost[end.q])) end = item;
  const rest = [];
  for (let q = end!.q; next[q] !== -1; q = m.edges[next[q]].to) rest.push(next[q]);
  return {
    end: end!,
    ok: false,
    rest
  };
}

function runMessage(m: Graph, w: string, search: Search) {
  const {
    end,
    ok,
    rest
  } = search;
  const q = fmt(end.q),
    left = w.slice(end.pos),
    last = m.final.includes(end.q);
  const first = m.edges[rest[0]];
  const needed = rest.map(k => m.edges[k].c).filter(c => c !== 'ε').join('');
  const counts = w.length === 0 ? 'The word is empty.' : w.length === 1 ? 'We used the only symbol.' : 'We used all ' + w.length + ' symbols.';
  const title = (ok ? 'Accepted' : 'Rejected') + ' at ' + q;
  const finish = rest.length ? fmt(m.edges[rest.at(-1)!].to) : q;
  if (ok) return {
    title,
    detail: counts + ' ' + q + ' is a final state (double circle).'
  };
  if (!last && !rest.length) return {
    title,
    detail: 'There is no way to reach a final state from ' + q + '. No path accepts this word.'
  };
  const repair = w.slice(0, end.pos) + needed;
  let detail;
  if (left) {
    if (last) {
      detail = q + ' is a final state, but “' + left + '” is still unread. No path can read the next ' + left[0] + '.';
    } else {
      detail = 'The next symbol is ' + left[0] + '. No path can read it here. ' + (first ? 'From ' + q + ', try ' + first.c + ' to go to ' + fmt(first.to) + '.' : '');
    }
  } else if (needed.length === 1 && rest.length === 1) {
    detail = 'The input is over. ' + q + ' is not a final state. We need one more ' + needed + ' to reach ' + finish + '.';
  } else if (needed.length === 1) {
    detail = 'The input is over. ' + q + ' is not final. One more ' + needed + ' and the free ε moves can take us to ' + finish + '.';
  } else {
    detail = 'The input is over. ' + q + ' is not final. From here, reading “' + needed + '” would reach ' + finish + '.';
  }
  return {
    title,
    detail,
    missing: first ? rest[0] : undefined,
    repair,
    remaining: needed
  };
}

function oneRoute(m: Graph, w: string, search: Search) {
  const {
    end,
    ok
  } = search;
  const moves: RouteNode[] = [];
  for (let x = end; x.prev; x = x.prev) moves.push(x);
  moves.reverse();
  const start = fmt(m.s);
  const fs: Frame[] = [{
    single: true,
    live: [m.s],
    pos: 0,
    hot: [],
    trail: [],
    title: 'Start at ' + start,
    detail: w ? 'Read “' + w + '” from left to right. Look for ' + w[0] + ' first.' : 'There are no symbols to read. Can we finish without reading anything?'
  }];
  const trail: number[] = [];
  for (const [j, x] of moves.entries()) {
    const e = m.edges[x.via!],
      from = fmt(e.from),
      to = fmt(e.to),
      free = e.c === 'ε';
    const following = w[x.pos],
      arrow = m.edges[moves[j + 1]?.via ?? -1];
    trail.push(x.via!);
    let title, detail;
    if (free) {
      title = 'Move from ' + from + ' to ' + to;
      detail = 'ε reads nothing. ' + (following ? 'The next symbol is still ' + following + '.' : 'All the input is already used.');
      if ((e.bend ?? 0) < 0) detail = 'Skip this group for free. ' + (following ? 'We still need to read ' + following + '.' : 'The input stays empty.');
      if ((e.bend ?? 0) > 0) detail = 'Go back to repeat the group. ' + (following ? 'The next symbol is still ' + following + '.' : 'This ε move reads nothing.');
    } else {
      title = 'Read ' + e.c + ' at ' + from;
      const step = from === to ? 'Follow the loop back to ' + to + '.' : 'Follow the ' + e.c + ' arrow to ' + to + '.';
      const after = following ? 'Next we need ' + following + '.' : 'That was the last symbol.';
      detail = step + ' ' + after;
      if (arrow?.c === 'ε' && following) detail = step + ' Next is ' + following + '. We can move on ε first.';
    }
    fs.push({
      single: true,
      live: [x.q],
      pos: x.pos,
      hot: [x.via!],
      trail: [...trail],
      title,
      detail,
      mark: e.mark,
      read: free ? null : x.pos - 1
    });
  }
  fs.push({
    single: true,
    live: [end.q],
    pos: end.pos,
    hot: [],
    trail,
    done: true,
    ok,
    ...runMessage(m, w, search)
  });
  return fs;
}

export function witnessFrames(m: Graph, w: string) {
  const result = guidedRoute(m, w);
  return result.ok ? oneRoute(m, w, result) : null;
}

export function traceFrames(m: Machine, w: string, all = false) {
  if (!all) return oneRoute(m, w, guidedRoute(m, w));
  const tick = budget();
  const fs: Frame[] = [];
  for (const f of simulate(m, w)) {
    if (f.done) {
      const hits = f.live.filter(q => m.final.includes(q));
      const prev = fs.at(-1)!;
      const detail = f.ok ? 'All input is used. ' + fmt(hits[0]) + ' is a final state, so this word passes.' : !f.live.length ? 'No path can read ' + w[prev.pos] + ' at position ' + (prev.pos + 1) + '.' : 'All input is used. None of the reachable states is final.';
      fs.push({
        ...f,
        detail,
        pos: prev.pos
      });
    } else if (!f.hot.length) {
      if (!fs.length) {
        fs.push({
          ...f,
          detail: w ? 'Look for ' + w[0] + ' first. We will keep every possible path.' : 'Check whether the empty word can reach a final state.'
        });
        continue;
      }
      const pos = f.pos - 1;
      fs.push({
        ...f,
        live: fs.at(-1)!.live,
        pos,
        blocked: true,
        title: 'No arrow for ' + w[pos],
        detail: 'None of the current states can read ' + w[pos] + '.'
      });
    } else {
      const prior = fs.at(-1)!.live;
      for (let j = 0; j < f.hot.length; j++) {
        tick();
        const k = f.hot[j],
          e = m.edges[k],
          free = e.c === 'ε',
          last = j === f.hot.length - 1;
        const live = last ? f.live : [...new Set([...(free ? prior : []), ...f.hot.slice(0, j + 1).map(v => m.edges[v].to)])];
        const title = fmt(e.from) + ' to ' + fmt(e.to) + (free ? ' for free' : ' on ' + e.c);
        const detail = free ? 'Keep the earlier states and add ' + fmt(e.to) + '. No symbol is used.' : f.hot.length === 1 ? 'Read ' + e.c + ' once. ' + (w[f.pos] ? 'Next is ' + w[f.pos] + '.' : 'The input is over.') : 'Choice ' + (j + 1) + ' of ' + f.hot.length + '. These arrows all use the same ' + e.c + ' at position ' + f.pos + '.';
        fs.push({
          ...f,
          hot: [k],
          title,
          detail,
          pos: !free && !last ? f.pos - 1 : f.pos,
          live,
          partial: !last,
          read: free ? null : f.pos - 1
        });
      }
    }
  }
  return fs;
}

export function teachRun(m: Machine, w: string, all: boolean) {
  return traceFrames(m, w, all);
}

export function simulate(m: Machine, w: string) {
  const tick = budget();
  let live = [m.s],
    pos = 0;
  const frames: Frame[] = [];
  function push(title: string, detail: string, hot: number[] = [], done = false) {
    tick();
    frames.push({
      live: [...live],
      pos,
      title,
      detail,
      hot,
      done,
      ok: done && live.some(q => m.final.includes(q))
    });
  }
  const hasEpsilon = m.edges.some(e => e.c === 'ε');
  function expand() {
    if (m.mode !== 'E' && !hasEpsilon) return;
    const got = new Set(live);
    let frontier = live;
    while (frontier.length) {
      const hot: number[] = [],
        added = new Set<number>();
      m.edges.forEach(({
        from,
        to,
        c
      }, j) => {
        if (c === 'ε' && frontier.includes(from) && !got.has(to)) {
          hot.push(j);
          added.add(to);
        }
      });
      if (!added.size) break;
      frontier = [...added];
      frontier.forEach(q => got.add(q));
      live = [...got];
      push('Follow ε without reading', 'Add ' + names(frontier) + ' and keep the earlier states. The input pointer stays at ' + pos + '.', hot);
    }
  }
  push('Start at ' + fmt(m.s), 'Only the start state is active. ' + (m.mode === 'E' ? 'Look for free ε moves first.' : 'Every arrow uses one symbol.'));
  expand();
  for (const c of w) {
    const hot: number[] = [],
      to = new Set<number>();
    m.edges.forEach((e, j) => {
      if (e.c === c && live.includes(e.from)) {
        hot.push(j);
        to.add(e.to);
      }
    });
    pos++;
    live = [...to];
    push('Read ' + c + ' · ' + pos + ' of ' + w.length, live.length ? 'Follow every ' + c + ' arrow from the active states. ' + (live.length > 1 ? 'Keep all ' + live.length + ' possibilities.' : 'Only one destination remains.') : 'No active state can read ' + c + '. All paths stop here.', hot);
    if (!live.length) break;
    expand();
  }
  const hits = live.filter(q => m.final.includes(q));
  push(hits.length ? 'Accepted' : 'Rejected', hits.length ? 'All input is used. ' + names(hits) + ' reached a double circle. One successful path is enough.' : live.length ? 'The input ended, but no active state is a double circle.' : 'No path survived symbol ' + pos + '.', [], true);
  return frames;
}
