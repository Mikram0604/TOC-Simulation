import { compileRE, guidedRoute, subsetRows, type DFA, type Edge } from './automata';
import { budget, StepLimit } from './limits';

export interface Problem {
  title: string;
  ref: string;
  names: string;
  links: string;
  ends: string;
  order: string;
  words: string[];
  hint: string;
  short?: string;
  why?: string;
  choices?: string[][];
  starts?: string;
  kleene?: boolean;
  partial?: boolean;
  table?: boolean;
}

type Model = ReturnType<typeof buildAutomaton>;

export interface ConversionFrame {
  tag: string;
  title: string;
  desc: string;
  ids: number[];
  names: string[];
  start: number;
  ends: number[];
  a: Record<string, string>;
  hot: number[][];
  arrows?: string[][];
  focus?: number;
  formula?: string;
  parts?: string[];
  caption?: string;
  cut?: boolean;
  changes?: string[];
  done?: boolean;
  grid?: string[][];
  gridLabel?: string;
  cells?: number[][];
  cell?: number[];
  entry?: number[];
  math?: string[];
  why?: string;
  values?: string[];
  summary?: boolean;
  pos?: number;
  ok?: boolean;
  fa?: boolean;
  re?: boolean;
}
export const conversionProblems: Problem[] = [{
  title: 'One loop between two arrows',
  ref: '',
  names: 'q0 q1 q2',
  links: '01a 11b 12a',
  ends: '2',
  order: '102',
  words: ['abba', 'aba', 'aa', 'ab', 'ba'],
  hint: 'Read a to enter the middle circle. Stay there for as many b’s as you want, then read a to finish.'
}, {
  title: 'Find 110 anywhere in a string',
  ref: '8:Q4(b)',
  names: 'A B C D',
  links: '0001 011 121 230 3301',
  ends: '3',
  order: '1203',
  words: ['110', '01101', '1110', '101'],
  hint: 'A lets you wait. To reach D you must read 1, then 1, then 0. Once there, any extra bits are fine.'
}, {
  title: 'Two final states and a dead end',
  short: '0*1*',
  why: 'We can stop after the 0s, or keep reading 1s. One star on each bit covers both choices.',
  ref: '',
  names: '1 2 3',
  links: '000 011 111 120 2201',
  ends: '01',
  order: '201',
  words: ['0011', '000', '111', '010', ''],
  hint: 'You can stop at 1 or 2. After you read a 1, the next 0 takes you to 3 and you can never get back.'
}, {
  title: 'Return to the start or finish at 2',
  short: '(aa*b)*(ε+a)',
  why: 'From 2, either take b straight back or read more a’s first. Both choices fit a*b. The last a is optional.',
  ref: '38:Q4(a)',
  names: '1 2 3',
  links: '01a 10b 12a 22a 20b',
  ends: '01',
  order: '210',
  words: ['aab', 'aa', 'aba', '', 'b'],
  hint: 'State 1 is already final. You may stop there, or take one more a to finish at 2. Look at the two ways back from 2.'
}, {
  title: 'Read pairs and come back to 0',
  ref: '',
  names: '0 1 2 3',
  links: '010 101 120 031 300 321 2201',
  ends: '0',
  order: '2130',
  words: ['0110', '10', '00', '11', ''],
  hint: 'Every accepted pair brings you back to 0. A pair of equal bits traps you at 2.'
}, {
  title: 'Finish with 10',
  short: '(0+1)*10',
  why: 'Any prefix is allowed. A 1 from any state puts us at q2. A final 0 then takes us to q3.',
  ref: '5:Q3(b)',
  names: 'q1 q2 q3',
  links: '000 011 111 120 211 200',
  ends: '2',
  order: '012',
  words: ['10', '00110', '100', '101'],
  hint: 'To finish at q3, the last arrow must read 0 from q2. The previous bit must have been 1 to put you at q2.'
}, {
  title: 'Read at least one 0',
  ref: '24:Q4(b)',
  names: 'q0 q1',
  links: '001 010 1101',
  ends: '1',
  order: '01',
  words: ['1101', '0', '111', ''],
  hint: 'A 1 keeps you at q0. The first 0 gets you to q1. Once there, both 0 and 1 keep you there.',
  kleene: true
}, {
  title: 'A table with an unreachable state',
  ref: '30:Q3(b)',
  names: 'q1 q2 q3 q4',
  links: '010 001 110 131 230 211 330 301',
  ends: '23',
  order: '2103',
  words: ['01', '010', '10010', '00', '011'],
  hint: 'The table marks q3 and q4 as final. Look for an arrow into q3. Without one, a run from q1 can finish only at q4.',
  table: true
}, {
  title: 'Return from q3 on 1',
  ref: '30:Q4(b)',
  names: 'q1 q2 q3',
  links: '001 010 121 211 220',
  ends: '2',
  order: '102',
  words: ['01', '101110', '011', '001'],
  hint: 'A 0 takes you from q1 to q2. Read 1 to get to q3. Now either read 0 there or take a round trip on 11.',
  kleene: true
}, {
  title: 'Build the first two Kleene tables',
  ref: '41:Q3(b)',
  names: 'q1 q2 q3',
  links: '010 001 120 101 220 211',
  ends: '2',
  order: '102',
  words: ['00', '100', '001', '010'],
  hint: 'The paper asks for R⁽⁰⁾ and R⁽¹⁾. First record direct arrows. Then allow q1 in the middle of a path.',
  kleene: true,
  partial: true,
  table: true
}, {
  title: 'A loop and a round trip',
  ref: '',
  names: '1 2 3',
  links: '000 011 120 210 221',
  ends: '2',
  order: '102',
  words: ['10', '00101', '1000', '100'],
  hint: 'Read any number of 0s, then 10. At state 3 a single 1 or a pair of 0s brings you back to 3.',
  kleene: true
}];
export const emptySet = '∅';
export const epsilon = 'ε';

export function alternatives(s: string) {
  let depth = 0,
    start = 0,
    parts = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++;
    if (s[i] === ')') depth--;
    if (!depth && s[i] === '+') {
      parts.push(s.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(s.slice(start));
  return parts;
}

export function unionOf(...terms: string[]) {
  const xs = [...new Set(terms.filter(t => t && t !== emptySet).flatMap(alternatives))];
  const extras = new Set();
  for (const r of xs) {
    if (isStarred(r)) {
      extras.add(epsilon);
      for (const opt of alternatives(r.length === 2 ? r[0] : r.slice(1, -2))) extras.add(opt);
    }
    // A starred factor may be omitted, so a shorter alternative can be redundant.
    let level = 0,
      begin = 0;
    for (let z = 0; z < r.length; z++) {
      if (!level && r[z] !== '*') begin = z;
      if (r[z] === '(') level++;
      if (r[z] === ')') level--;
      if (!level && r[z] === '*') {
        // Skip consecutive stars so a factor inside b** is never spliced out to leave a stray *.
        while (r[z + 1] === '*') z++;
        const shorter = r.slice(0, begin) + r.slice(z + 1);
        if (shorter) extras.add(shorter);
      }
    }
  }
  const ys = xs.filter(t => !extras.has(t));
  return ys.join('+') || emptySet;
}

function simpleStar(s: string) {
  return (s.length === 1 ? s : '(' + s + ')') + '*';
}

function isStarred(x: string) {
  if (!x.endsWith('*')) return false;
  if (x.length === 2) return true;
  if (x[0] !== '(') return false;
  let d = 0;
  for (let j = 0; j < x.length - 2; j++) {
    if (x[j] === '(') d++;
    if (x[j] === ')') d--;
    if (d <= 0) return false;
  }
  return d === 1;
}

export function kleeneStar(x: string) {
  if (!x || x === emptySet || x === epsilon) return epsilon;
  const a = alternatives(x).filter(t => t && t !== epsilon && t !== emptySet).join('+');
  if (!a) return epsilon;
  return isStarred(a) ? a : simpleStar(a);
}

export function groupExpression(t: string) {
  return alternatives(t).length > 1 ? '(' + t + ')' : t;
}

export function concatenate(...terms: string[]) {
  if (terms.some(t => !t || t === emptySet)) return emptySet;
  const items = terms.filter(t => t !== epsilon);
  for (let i = 0; i < items.length - 1;) {
    const x = items[i],
      y = items[i + 1];
    if (isStarred(y) && alternatives(x).includes(epsilon) && kleeneStar(x) === y) items.splice(i, 1);else if (isStarred(x) && (x === y || alternatives(y).includes(epsilon) && kleeneStar(y) === x)) items.splice(i + 1, 1);else i++;
  }
  return items.map(groupExpression).join('') || epsilon;
}

export function buildAutomaton(q: Problem, choice = 0) {
  const names = q.names.split(' ');
  if (names.length > 10) throw Error('Compact automaton encoding supports up to 10 states.');
  const starts = [...(q.choices?.[choice][1] || q.starts || '0')].map(Number);
  const final = [...q.ends].map(Number),
    edges: Edge[] = [],
    a: Record<string, string> = {};
  if (starts.some(v => !Number.isInteger(v) || v < 0 || v >= names.length)) throw Error('Invalid start state index in ' + q.title);
  if (final.some(v => !Number.isInteger(v) || v < 0 || v >= names.length)) throw Error('Invalid final state index in ' + q.title);
  function put(from: number, to: number, c: string) {
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 0 || to < 0 || from >= names.length || to >= names.length) throw Error('Invalid edge index in ' + q.title);
    edges.push({
      from,
      to,
      c
    });
    const key = [from, to].join(',');
    a[key] = unionOf(a[key], c);
  }
  const trimmedLinks = q.links.trim();
  if (trimmedLinks) for (const [i, j, ...letters] of trimmedLinks.split(/\s+/)) {
    if (!letters.length) throw Error('Invalid edge definition in ' + q.title);
    for (const c of letters) put(+i, +j, c);
  }
  const alphabet = [...new Set(edges.map(e => e.c))].sort();
  let s = starts[0];
  if (starts.length > 1) {
    s = names.push('S') - 1;
    for (const v of starts) put(s, v, epsilon);
  }
  const nodes = names.map((_, i) => i);
  const order = s === 0 ? nodes : [s, ...nodes.filter(i => i !== s)];
  return {
    q,
    names,
    s,
    final,
    edges,
    nodes,
    alphabet,
    order,
    a,
    choice
  };
}

export function eliminateStates(m: Model) {
  const tick = budget();
  const names = m.names.slice(),
    n = (i: number) => names[i],
    frames: ConversionFrame[] = [];
  const simple = m.q.short && !m.choice ? m.q.short : null;
  let a = {
      ...m.a
    },
    ids = [...m.order],
    start = m.s,
    ends = m.final.slice();
  const edge = (i: number, j: number) => a[[i, j].join(',')] || emptySet;
  const path = (i: number, j: number) => n(i) + ' → ' + n(j);
  function frame(tag: string, title: string, desc: string, extra: Partial<ConversionFrame> = {}) {
    tick();
    frames.push({
      tag,
      title,
      desc,
      names,
      ids: [...ids],
      start,
      ends: ends.slice(),
      a: {
        ...a
      },
      hot: [],
      ...extra
    });
  }
  function drop(k: number) {
    ids = ids.filter(v => v !== k);
    ends = ends.filter(v => v !== k);
    for (const v of [...ids, k]) {
      delete a[[v, k].join(',')];
      delete a[[k, v].join(',')];
    }
  }
  const order = [...m.q.order].map(Number);
  const initial = names[start];
  const oldEnds = ends.slice(),
    hot: number[][] = [];
  if (n(start) === 'S') {
    for (const v of ids) if (edge(start, v) === epsilon) hot.push([start, v]);
  } else {
    const old = start;
    start = names.push('S') - 1;
    ids.unshift(start);
    a[[start, old].join(',')] = epsilon;
    hot.push([start, old]);
  }
  const finish = names.push('F') - 1;
  ids.push(finish);
  ends = [finish];
  for (const v of oldEnds) {
    a[[v, finish].join(',')] = epsilon;
    hot.push([v, finish]);
  }
  const entry = hot.filter(([v]) => v === start).map(([, v]) => n(v)).join(' and ');
  const exit = oldEnds.map(n).join(' and ');
  const setup = (initial === 'S' ? 'Draw two ε arrows from S, one to q1 and one to q0. ' : 'Draw an ε arrow from S to ' + entry + '. ') + (oldEnds.length > 1 ? 'Connect both old final states, ' + exit + ', to the same F.' : 'Draw another ε arrow from ' + exit + ' to F.') + ' Only F gets a double circle. ε means we move without reading a symbol.';
  frame('Set up', 'Add a new start S and one final state F.', setup, {
    hot,
    arrows: hot.map(([i, j]) => [n(i), n(j)])
  });
  if (m.q === conversionProblems[0]) {
    frame('Enter', 'Read a to reach q1.', 'The arrow from q0 to q1 says a. Write a first.', {
      hot: [[0, 1]],
      focus: 1,
      formula: 'a',
      parts: ['a', '', '']
    });
    frame('Loop', 'How many b’s can we read?', 'We can skip the loop, go around once, or go around again and again. We write b* for all of these choices.', {
      hot: [[1, 1]],
      focus: 1,
      formula: 'ab*',
      parts: ['a', 'b*', '']
    });
    frame('Leave', 'Read one more a to finish.', 'The arrow to q2 needs a. Put that after b*. Even aa works because we can skip the b loop.', {
      hot: [[1, 2]],
      focus: 2,
      formula: 'ab*a',
      parts: ['a', 'b*', 'a']
    });
  }
  const reach = (seeds: number[], reverse: boolean) => {
    const seen = new Set(seeds);
    for (const v of seen) for (const w of ids) if ((reverse ? edge(w, v) : edge(v, w)) !== emptySet) seen.add(w);
    return seen;
  };
  const seen = reach([start], false),
    useful = reach(ends, true);
  for (const k of order) if (!seen.has(k) || !useful.has(k)) {
    const why = !seen.has(k) ? 'There is no path from ' + initial + ' to ' + n(k) + '. Even a double circle is useless if we cannot reach it.' : 'Once we enter ' + n(k) + ', we can never reach a double circle. No accepted string uses this state.';
    frame('Check the paths', 'Can we use ' + n(k) + '?', why, {
      focus: k,
      cut: true
    });
    drop(k);
    frame('Remove a state', 'Cross out ' + n(k) + '.', 'Remove its arrows too. Every path that can accept a string is still here.');
  }
  for (const k of order) {
    if (!ids.includes(k) || k === start || ends.includes(k)) continue;
    const rest = ids.filter(i => i !== k),
      routes = [];
    for (const i of rest) for (const j of rest) {
      const enter = edge(i, k),
        loop = edge(k, k),
        exit = edge(k, j),
        old = edge(i, j);
      if (enter === emptySet || exit === emptySet) continue;
      const repeat = kleeneStar(loop),
        via = concatenate(enter, repeat, exit),
        result = unionOf(old, via);
      const hot = [[i, k], ...(loop === emptySet ? [] : [[k, k]]), [k, j]];
      routes.push({
        i,
        j,
        enter,
        repeat,
        exit,
        loop,
        old,
        via,
        result,
        hot
      });
    }
    for (const [r, t] of routes.entries()) {
      const {
        i,
        j,
        enter,
        repeat,
        exit,
        loop,
        old,
        via,
        result,
        hot
      } = t;
      const explain = m.q === conversionProblems[0] && k === 1 ? 'One arrow can say all three things. Write a, then b*, then a. Now we can remove q1 without losing any strings.' : loop === emptySet ? 'There is no loop. Join the two arrows in order.' : 'Repeat ' + groupExpression(loop) + ' as many times as you like, even zero. That gives ' + repeat + '.';
      const parts = [enter, loop === emptySet ? '—' : repeat, exit];
      frame('Remove ' + n(k) + (routes.length > 1 ? '  ·  Path ' + (r + 1) + ' of ' + routes.length : ''), n(i) + ' → ' + n(k) + ' → ' + n(j), explain + ([enter, exit].includes(epsilon) ? ' Skip ε when writing the letters.' : ''), {
        focus: k,
        hot,
        formula: via,
        parts,
        caption: i === j ? 'New loop at ' + n(i) : 'Shortcut ' + path(i, j)
      });
      if (old !== emptySet) frame('Keep both paths', 'There’s already ' + (i === j ? 'a loop at ' + n(i) : 'an arrow from ' + n(i) + ' to ' + n(j)) + '.', 'We can use the old path or the new one. The + sign means “or”. Keep each choice once.', {
        hot: [...hot, [i, j]],
        focus: k,
        parts: [old, via],
        formula: result,
        caption: 'Both choices'
      });
    }
    drop(k);
    for (const t of routes) a[[t.i, t.j].join(',')] = t.result;
    frame('Redraw', 'Remove ' + n(k) + ' and its arrows.', routes.length === 1 ? routes[0].i === routes[0].j ? 'The trip ends where it began. Draw it as a loop.' : 'The new arrow reads exactly what the old path read.' : 'All ' + routes.length + ' routes through ' + n(k) + ' now have shortcuts. We can safely erase that state.', {
      hot: routes.map(t => [t.i, t.j]),
      changes: routes.map(t => path(t.i, t.j) + '  =  ' + t.result)
    });
  }
  const answer = edge(start, ends[0]);
  frame(simple ? 'Last arrow' : 'Final answer', 'Read the last arrow.', simple ? 'This is already a correct answer. Take one more step to see a shorter way to write it.' : m.q !== conversionProblems[0] ? 'Its label gives all the strings that take us from the start to a final state. Try a string below to see why.' : 'Start with a. Read zero or more b’s. End with a. That’s why aa, aba and abba all work.', {
    formula: answer,
    caption: 'Regular expression',
    hot: [[start, ends[0]]],
    done: !simple
  });
  if (simple) frame('Final answer', 'Write the same rule more simply.', m.q.why ?? m.q.hint, {
    formula: simple,
    caption: 'Shorter equivalent expression',
    hot: [[start, ends[0]]],
    done: true
  });
  return {
    frames,
    answer: simple || answer,
    raw: answer
  };
}

export function kleeneTables(m: Model, answer: string) {
  const tick = budget();
  const names = m.names,
    ids = m.nodes,
    frames: ConversionFrame[] = [];
  const pair = (i: number, j: number) => names[i] + ' → ' + names[j];
  const base = {
    names,
    ids: m.order,
    start: m.s,
    ends: m.final,
    a: m.a,
    hot: []
  };
  const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const SUB = '₀₁₂₃₄₅₆₇₈₉';
  const toSuper = (n: number) => String(n).split('').map(d => SUPER[Number(d)] ?? d).join('');
  const toSub = (n: number) => String(n).split('').map(d => SUB[Number(d)] ?? d).join('');
  const label = (k: number) => 'R⁽' + toSuper(k) + '⁾';
  const sub = (i: number) => toSub(i + 1),
    r = (k: number, i: number, j: number) => label(k) + sub(i) + sub(j);
  const goalName = m.final.length ? names[m.final[0]] : emptySet;
  const g0 = ids.map(i => ids.map(j => unionOf(i === j ? epsilon : emptySet, m.a[[i, j].join(',')])));
  let grid = g0.map(row => row.map(() => '·'));
  const add = (o: Partial<ConversionFrame> & Pick<ConversionFrame, 'title' | 'desc' | 'tag'>) => {
    tick();
    frames.push({
      ...base,
      ...o
    });
  };
  add({
    tag: 'Read the diagram',
    title: 'Start at ' + names[m.s] + '. Finish at ' + goalName + '.',
    desc: 'A row tells us where we start. A column tells us where we end. Cell 12 means the first row and the second column. ' + (m.q.partial ? 'The paper asks for just the first two tables.' : 'The double circle marks the finish. We want every way to get there.'),
    formula: pair(m.s, m.final[0] ?? m.s),
    caption: 'Our goal',
    focus: m.s
  });
  for (const i of ids) for (const j of ids) {
    const direct = m.a[[i, j].join(',')],
      diag = i === j;
    grid = grid.map(row => row.slice());
    grid[i][j] = g0[i][j];
    const desc = diag ? 'We can stay here without reading anything. Write ε. ' + (direct ? 'We can also take the loop on ' + direct + '. Keep both choices with +.' : 'There is no loop to add.') : direct ? 'Follow the arrow from ' + names[i] + ' to ' + names[j] + '. Copy its label. Do not take a detour yet.' : 'No arrow goes directly from ' + names[i] + ' to ' + names[j] + '. Write ∅ for no path. This is different from ε, which allows an empty move.';
    add({
      tag: 'k = 0 · Direct arrows',
      title: pair(i, j),
      desc,
      grid,
      gridLabel: label(0),
      cells: [[i, j]],
      entry: [0, i, j],
      hot: direct ? [[i, j]] : [],
      formula: r(0, i, j) + ' = ' + grid[i][j],
      caption: 'Row ' + (i + 1) + ' · Column ' + (j + 1)
    });
  }
  add({
    tag: 'k = 0',
    title: 'The first table is ready.',
    desc: 'Every diagonal cell contains ε. Every other cell shows a direct arrow or ∅. Now allow one state in the middle.',
    grid,
    gridLabel: label(0),
    summary: true
  });
  for (const k of ids) {
    const next = ids.map(i => ids.map(j => unionOf(grid[i][j], concatenate(grid[i][k], kleeneStar(grid[k][k]), grid[k][j]))));
    const tag = 'k = ' + (k + 1) + ' · Allow ' + names[k],
      cells = [];
    add({
      tag,
      title: 'Can we go through ' + names[k] + '?',
      desc: 'Keep the previous path and add any route through ' + names[k] + ', repeating its loop zero or more times. Read all four terms from ' + label(k) + '.',
      grid,
      gridLabel: label(k),
      focus: k,
      formula: label(k + 1) + 'ᵢⱼ = ' + label(k) + 'ᵢⱼ + ' + label(k) + 'ᵢₖ (' + label(k) + 'ₖₖ)* ' + label(k) + 'ₖⱼ',
      caption: 'Kleene’s recurrence formula'
    });
    for (const i of ids) for (const j of ids) {
      const x = grid[i][k],
        y = grid[k][k],
        z = grid[k][j],
        old = grid[i][j],
        loop = kleeneStar(y),
        via = concatenate(x, loop, z),
        value = next[i][j];
      if (value !== old) cells.push([i, j]);
      const symbolic = r(k + 1, i, j) + ' = ' + r(k, i, j) + ' + ' + r(k, i, k) + ' (' + r(k, k, k) + ')* ' + r(k, k, j);
      const raw = old + ' + ' + [groupExpression(x), '(' + y + ')*', groupExpression(z)].join(' · ');
      const calc = old + ' + ' + via;
      const desc = x === emptySet ? 'We cannot get from ' + names[i] + ' to ' + names[k] + '. The detour is impossible, so keep the old entry.' : z === emptySet ? 'There is no way from ' + names[k] + ' to ' + names[j] + ' in this table. The new path contributes ∅.' : value === old ? 'This detour adds no new strings. The old entry already covers them.' : old === emptySet ? 'We had no path before. This time we can go through ' + names[k] + '. Keep only this new route.' : value === via ? 'The new route includes the old choice. A star allows zero trips around the loop. Write the result just once.' : 'There are two ways now. Keep the old route and the new route, joined with +.';
      const why = y === epsilon ? 'ε* is ε. It adds no letters.' : alternatives(y).includes(epsilon) ? '(' + y + ')* becomes ' + loop + '. The star already allows zero repeats.' : 'The repeated part is ' + loop + '.';
      add({
        tag,
        title: pair(i, j),
        desc,
        grid,
        gridLabel: label(k),
        focus: k,
        cell: [i, j, k],
        entry: [k + 1, i, j],
        formula: r(k + 1, i, j) + ' = ' + value,
        caption: 'New entry',
        math: [symbolic, raw, calc],
        why: via === emptySet ? 'A missing part makes the whole detour ∅.' : why,
        values: [old, x, loop, z]
      });
    }
    grid = next;
    const done = k === 0 && m.q.partial;
    add({
      tag,
      title: label(k + 1) + ' is ready.',
      desc: done ? 'Stop here. Q3(b) asks for R⁽⁰⁾ and R⁽¹⁾ only. Both are under the full calculation below.' : cells.length + ' ' + (cells.length === 1 ? 'entry changed.' : 'entries changed.') + ' The highlighted cells now allow new paths. ' + (k + 1 === ids.length ? 'We can read the answer now.' : 'Use this table for the next round.'),
      grid,
      gridLabel: label(k + 1),
      cells,
      summary: true,
      done
    });
    if (done) return {
      frames,
      answer
    };
  }
  const final = unionOf(...m.final.map(i => grid[m.s][i]));
  add({
    tag: 'Final answer',
    title: 'Read ' + (m.final.length ? r(ids.length, m.s, m.final[0]) : emptySet) + '.',
    desc: 'Find the start row and the final column. Now every state is allowed in between. ' + m.q.hint,
    grid,
    gridLabel: label(ids.length),
    cells: m.final.map(i => [m.s, i]),
    formula: final,
    caption: 'Regular expression',
    done: true
  });
  return {
    frames,
    answer: final
  };
}

export function verifyEquivalence(m: Model, answer: string) {
  const left = subsetRows(m).dfa,
    right = compileRE(answer, m.alphabet, 3000, 256).dfa;
  const tick = budget(65536);
  const pairs = [[left.start, right.start]],
    visited = new Set();
  for (const [a, b] of pairs) {
    const key = a + '|' + b;
    if (visited.has(key)) continue;
    tick();
    visited.add(key);
    if (left.accept.includes(a) !== right.accept.includes(b)) throw Error('Conversion mismatch in ' + m.q.title);
    for (const c of m.alphabet) pairs.push([left.delta[a][c], right.delta[b][c]]);
  }
  return {
    left,
    right,
    count: visited.size
  };
}

export function traceConversion(m: Model, w: string, checked: ReturnType<typeof verifyEquivalence>) {
  if (w.length > 256) throw new StepLimit();
  if ([...w].some(c => !m.alphabet.includes(c))) throw Error('Symbol outside the alphabet.');
  const route = guidedRoute(m, w),
    chain = [];
  for (let t: typeof route.end | null = route.end; t; t = t.prev) chain.unshift(t);
  const n = (i: number) => m.names[i],
    edges = m.edges;
  const frames: ConversionFrame[] = chain.map(t => {
    const e = edges[t.via ?? -1],
      name = n(t.q);
    const title = !e ? 'Start at ' + name + '.' : e.c === epsilon ? 'Move to ' + name + ' for free.' : 'Read ' + e.c + ' and ' + (e.from === e.to ? 'stay at ' : 'go to ') + name + '.';
    const desc = (!e ? 'Follow one path. ' : e.c === epsilon ? 'ε uses no letter. ' : 'The ' + e.c + ' arrow goes from ' + n(e.from) + ' to ' + name + '. ') + (t.pos < w.length ? 'Next we need ' + w[t.pos] + '.' : 'No letters left. Check for a double circle.');
    return {
      ids: m.order,
      names: m.names,
      start: m.s,
      ends: m.final,
      a: m.a,
      tag: 'String checker',
      hot: e ? [[e.from, e.to]] : [],
      focus: t.q,
      title,
      desc,
      pos: t.pos
    };
  });
  const end = route.end,
    name = n(end.q),
    ok = route.ok;
  const accepts = (d: DFA) => d.accept.includes([...w].reduce((p, c) => d.delta[p][c], d.start));
  const fa = accepts(checked.left),
    re = accepts(checked.right);
  if (fa !== ok || re !== ok) throw Error('Trace mismatch');
  let desc = ok ? 'All input is used. ' + name + ' is a double circle, so this path succeeds.' : end.pos < w.length ? 'We still need ' + w[end.pos] + '. No path can read it at position ' + (end.pos + 1) + '.' : 'The input is over. ' + name + ' is not a final state. No path finishes in a double circle.';
  if (!ok && route.rest.length) {
    const extra = route.rest.map(i => edges[i].c).filter(c => c !== epsilon).join('');
    if (extra) desc += ' Try ' + w.slice(0, end.pos) + extra + ' to reach ' + n(edges[route.rest.at(-1)!].to) + '.';
  }
  frames.push({
    ...frames.at(-1)!,
    title: (ok ? 'Accepted' : 'Rejected') + ' at ' + name,
    desc,
    hot: [],
    ok,
    fa,
    re,
    done: true
  });
  return frames;
}
