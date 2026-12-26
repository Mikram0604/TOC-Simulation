import { cases } from './pumpingCases';
import { StepLimit } from './limits';

export interface Proof {
  title: string;
  ref: string;
  rule: string;
  steps: true | string[][];
  make?: never;
}

export interface Application {
  title: string;
  ref: string;
  rule: string;
  word: string;
  choose: string;
  i: number | 'q+1';
  out: string;
  why: string;
  id: string;
  make: (length: number) => string;
  accept: (word: string) => boolean;
}
export const witnessArguments: Record<string, string[]> = {
  equal: ['L = {aⁿbⁿ | n ≥ 0}', '2p', 'Choose p a’s followed by p b’s. This places every possible loop in the a’s and leaves the b’s untouched. The same proof covers n ≥ 1 because p ≥ 1.', 'aᵖ⁻ᵗ bᵖ', 'The first block now has p − t symbols. The second still has p. As t ≥ 1, p − t < p. The two counts must agree, so the new word is outside L.', 'aaabbb', 'a · aa · bbb', 'abbb', 'One a remains, but there are three b’s.'],
  twice: ['L = {0ⁿ1²ⁿ | n ≥ 1}', '3p', 'The first p symbols are zeros. Changing them cannot change the number of ones.', '0ᵖ⁻ᵗ 1²ᵖ', 'For p − t zeros the language requires 2(p − t) ones. The word still has 2p ones. The difference is 2t > 0. Even if all zeros vanish, the word is invalid.', '000111111', '0 · 00 · 111111', '0111111', 'One zero requires two ones. Six remain.'],
  mirror: ['L = {wwᴿ | w ∈ {a,b}*}', '2p + 2', 'Choose w = aᵖb. Its reverse is baᵖ. Thus s = wwᴿ. The central bb separates the two matching a-blocks.', 'aᵖ⁻ᵗ bb aᵖ', 'The left run of a’s now has length p − t, but the right run has length p. Because these differ, the word and its reverse differ. Every word of the form wwᴿ must be a palindrome.', 'aaabbaaa', 'a · aa · bbaaa', 'abbaaa', 'The left and right runs have lengths one and three.'],
  more: ['L = {aⁱbʲ | i > j}', '2p + 1', 'Choose p + 1 a’s and p b’s. The initial lead is exactly one, so removing even a single a destroys the strict inequality.', 'aᵖ⁺¹⁻ᵗ bᵖ', 'There are p + 1 − t ≤ p a’s and exactly p b’s. There must be strictly more a’s. Equality also fails.', 'aaaabbb', 'a · aa · abbb', 'aabbb', 'Two a’s are fewer than three b’s.'],
  less: ['L = {0ⁿ1ᵐ | n ≤ m}', '2p', 'Choose equality n = m = p. Removing zeros would preserve n ≤ m, so we will repeat y instead.', '0ᵖ⁺ᵗ 1ᵖ', 'There are p + t zeros and p ones. Since p + t > p, the required inequality n ≤ m is false.', '000111', '0 · 00 · 111', '00000111', 'Five zeros exceed three ones.'],
  outer: ['L = {0ⁿ1ᵐ2ⁿ | n, m ≥ 1}', '2p + 1', 'Set n = p and m = 1. A single 1 suffices. Only the outer two blocks must have equal lengths.', '0ᵖ⁻ᵗ 1 2ᵖ', 'The first and last blocks have lengths p − t and p. They differ because t ≥ 1. The middle 1 cannot restore equality.', '0001222', '0 · 00 · 1222', '01222', 'There is one zero but three twos.'],
  prime: ['L = {aʲ | j is prime}', 'q', 'There are arbitrarily large primes. Choose a prime q ≥ p. Choosing p itself would be unsafe because the pumping length may be composite.', 'a^{q+qt}', 'The original length is q. Taking q + 1 copies adds q copies of a block of length t. The new length is q + qt = q(1 + t). Both factors are at least 2, so it is composite.', 'aaa', 'a · aa · ε', 'aaaaaaaaa', 'Here q = 3 and t = 2. Four copies of y give length 9 = 3 × 3.']
};
export const pumpingSteps = [
  ["Pumping Lemma Theorem", "If L is regular, there is a pumping length n ≥ 1. Every word w in L with at least n symbols has a split w = xyz satisfying these three conditions. Pumping means changing only the number of copies of y.", "w = xyz     ·     x, y, z ∈ Σ*", "1 · Statement"],
  ["Meet a machine with two states.", "This machine accepts words with an even number of a’s. It starts in E because zero is even. Each a switches sides. A b leaves the count unchanged. The double circle marks E as accepting.", "E means even. O means odd.", "A real example"],
  ["Read the first a.", "We were in E before reading anything. After the first a we are in O. We have read just one symbol but already visited two states.", "E → O   ·   2 visits", "Count the start too"],
  ["Read the second a.", "Now we are back in E. Two states, three visits. The machine cannot tell whether we have read aa or nothing, because both leave it in E.", "E → O → E   ·   3 visits", "A state repeats"],
  ["Read b and accept.", "The last b keeps us in E, a final state. Our word aab is accepted. The part aa took us from E back to E. That whole trip is a loop, even though it used two arrows.", "aab ends in E", "The original word works"],
  ["Cut the word at the two visits to E.", "Before the first visit we read nothing, so x = ε (the empty word). Between the visits we read aa, so y = aa. The leftover b is z. Only y will change.", "x = ε     y = aa     z = b", "What x, y and z mean"],
  ["Try skipping or repeating aa.", "Try each button. Every copy of aa brings us back to E. With zero copies we are already in E. Either way, we can still read b and accept. This is called pumping.", "xy^qz = (aa)^qb", "Why pumping works"],
  ["Would any split work?", "Choose just one a for y. Removing it from aab gives ab, which ends in O. This split fails. But the split y = aa works for every q. A regular language only needs one good split per long word.", "One bad split proves nothing.", "A common exam mistake"],
  ["Count the visits.", "Assume L is regular. A DFA M = (Q, Σ, δ, q₀, F) accepts it. Set n = |Q|. Take any accepted word w of length m ≥ n. Count the start and the visits after its first n symbols. By the pigeonhole principle, a state must repeat.", "n states → n + 1 visits → a repeat", "2 · Proof"],
  ["Find the two cuts.", "Call the state after i symbols qᵢ. Suppose we visit it again after j symbols. The two visits are at different positions. Reading the symbols between them takes us around a loop.", "qᵢ = qⱼ    ·    0 ≤ i < j ≤ n", "2 · Proof"],
  ["Divide w into x, y and z.", "Read x to reach the repeated state. Read y to return there. Read z to finish at the accepting state. The second cut is within the first n letters, and the two cuts are at least one letter apart.", "|xy| = j ≤ n    ·    |y| = j − i ≥ 1", "3 · Division of the string"],
  ["Why can we repeat y?", "The double circle marks the accepting state. Whatever the number of trips around the upper loop, z always starts at the same state. Watch the next four cases.", "q counts copies of y. The split stays fixed.", "4 · Pumping y"],
  ...cases.map(([label, expansion, explanation], q) => [
    `Case ${q + 1} · ${label}`, explanation, `xy^${q}z = ${expansion} ∈ L`, `4 · Pumping y · q = ${q}`
  ]),
  ["The general case", "Zero trips leave us at qᵢ. Each extra trip returns us to qᵢ. Thus the same suffix z always reaches the same accepting state. This proves the theorem for every regular language.", "xy^qz ∈ L for every integer q ≥ 0", "Conclusion"],
  ["Why is aⁿbⁿ not regular?", "Suppose the language is regular. Choose aⁿbⁿ. No matter how we split it, |xy| ≤ n keeps y inside the a’s. Removing y deletes at least one a but no b. The counts cannot match. This contradicts the lemma.", "q = 0 → fewer a’s than b’s → xz ∉ L", "5 · Application"],
];

function applicationFrames(q: Application) {
  if (q.id === 'equal') return [
    ['Equal counts', 'All a’s come first. There must be exactly as many a’s as b’s.', 'L = { aⁿbⁿ | n ≥ 0 }'],
    ['Assume L is regular.', 'Let n be the number of states in a DFA accepting L. Use n as the pumping length.', 'n ≥ 1'],
    ['Choose the word.', 'Take exactly n a’s followed by n b’s. This word is long enough for the lemma.', 'w = aⁿbⁿ ∈ L   ·   |w| = 2n ≥ n'],
    ['Split the word.', 'Start with the last a as y. Try moving the cuts. Every allowed y stays within the first n letters.', '|xy| ≤ n   ·   |y| ≥ 1'],
    ['Pump y.', 'Keep x and z fixed. Compare the two counts as you change the number of copies.', 'xy^qz ∈ L is required for every q ≥ 0'],
    ['Remove y.', 'At least one a disappears. All n b’s remain, so the counts cannot be equal.', 'xy^0z = xz ∉ L'],
    ['Contradiction', 'Every allowed split fails at q = 0. No DFA can accept exactly this language.', 'L is not regular.']
  ].map(([title, desc, formula]) => ({ title, desc, formula, tag: 'Proof by contradiction', caption: 'Key condition' }));
  const [lang, len, choice, out, violation] = witnessArguments[q.id];
  const c = q.make(3)[0],
    i = typeof q.i === 'number' ? q.i : 'q + 1';
  const label = q.id === 'equal' ? 'The two counts must stay equal.' : q.rule;
  return [['What does the language require?', label + ' Imagine a machine that always gets this right. Can it still get it right if a loop changes part of the word?', lang, 'The rule'], ['Assume a DFA exists.', 'If this language is regular, a DFA accepts exactly its words. Call its number of states p. Every accepted word of length at least p must have a loop inside its first p symbols.', 'p is fixed by the machine. We choose the word.', 'Assumption'], ['Pick a word that exposes the problem.', choice + ' This word belongs to L and is long enough.', 's = ' + q.word + '     |s| = ' + len + ' ≥ p', 'Choose s'], ['Where could the loop be?', 'The machine may choose any split s = xyz. But |xy| ≤ p keeps both x and y inside the first p symbols. Every symbol there is ' + c + '. So y is a nonempty block of ' + c + 's. Call its length t.', 'y = ' + c + 'ᵗ   with   1 ≤ t ≤ p', 'Every legal split'], ['Change only y.', i === 0 ? 'Try zero copies. Delete the highlighted block. Nothing else moves into or out of the word.' : i === 2 ? 'Try two copies. Deleting zeros leaves the inequality true. Duplicating y adds zeros without adding ones.' : typeof i === 'number' ? 'Try ' + i + ' copies of y.' : 'Choose q + 1 copies. There is one copy already, so this adds q blocks, each of length t.', 'i = ' + i + '   →   ' + out, 'Pump the word'], ['Which rule failed?', violation, 'xy^iz ∉ L', 'Contradiction'], ['Why does this prove it?', 'The lemma requires at least one split that survives all repeat counts. Our argument used only t ≥ 1 and the location of y. It breaks every possible split, even for an arbitrarily large p. No such DFA exists.', 'Therefore L is not regular.', 'Conclusion']].map(([title, desc, formula, tag]) => ({
    title,
    desc,
    formula,
    tag,
    caption: 'Exam step'
  }));
}
export const pumpingTheorem: Proof = {
  title: 'State and prove the pumping lemma',
  ref: '1:Q3(c) 8:Q4(a) 17:Q3(b) 21:Q3(c) 24:Q4(c) 27:Q4(b) 34:Q4(a) 35:Q4(a) 38:Q3(b) 41:Q4(b) 42:Q3(b)',
  rule: 'Why must a state repeat? Follow the word aab, then derive the three conditions.',
  steps: true
};
export const kleeneTheorems: Proof[] = [{
  title: 'Why every FA has an RE',
  ref: '41:Q4(a)',
  rule: 'Turn paths into expressions one state at a time.',
  steps: [['Number the states.', 'Suppose the machine has n states. Let R⁽ᵏ⁾ᵢⱼ describe all strings that take us from i to j using only the first k states in between.', 'i = start of path, j = end of path', 'From i', 'Allowed middle states 1 … k', 'To j'], ['Write the direct paths.', 'At k = 0 we cannot pass through a middle state. Join parallel arrow labels with +. Add ε if i = j. If no choice exists, use ∅.', 'R⁽⁰⁾ᵢⱼ = direct labels, plus ε if i = j', 'One arrow → its label', 'Stay put → ε', 'No path → ∅'], ['Allow one more state.', 'A path either avoids state k in the middle or visits it. If it visits, go in, loop any number of times and leave. Each part comes from the previous round.', 'R⁽ᵏ⁾ᵢⱼ = R⁽ᵏ⁻¹⁾ᵢⱼ + R⁽ᵏ⁻¹⁾ᵢₖ (R⁽ᵏ⁻¹⁾ₖₖ)* R⁽ᵏ⁻¹⁾ₖⱼ', 'R⁽ᵏ⁻¹⁾ᵢⱼ', 'or', 'R⁽ᵏ⁻¹⁾ᵢₖ (R⁽ᵏ⁻¹⁾ₖₖ)* R⁽ᵏ⁻¹⁾ₖⱼ'], ['Read the final row entries.', 'After n rounds, all middle states are allowed. From the start row, join the entries for all final states with +. Every accepting path is included, and only accepting paths are included.', 'RE = R⁽ⁿ⁾(s, f₁) + … + R⁽ⁿ⁾(s, fᵣ)', 'Start row s', 'All final columns', 'One regular expression']]
}, {
  title: 'Why every RE has a finite automaton',
  ref: '21:Q3(b) 43:Q4(b)',
  rule: 'Build a small machine for each part, then join them.',
  steps: [['Start with the smallest expressions.', 'For ∅ use a start with no way to a separate final. For ε make the start final. For one letter a, draw one arrow to the final state.', '∅, ε and a each have a machine', '∅    ○     ◎', 'ε    ◎', 'a    ○ —a→ ◎'], ['For +, choose a machine.', 'Assume we already have machines for R and T with separate starts and finishes. Add a new start with ε arrows to both starts. Connect both finishes to a new final with ε.', 'L(R + T) = L(R) ∪ L(T)', 'Start → ε → R → ε → F', 'or', 'Start → ε → T → ε → F'], ['For concatenation, join them.', 'Keep the start of R. Link each finish of R to the start of T with ε. Only the finishes of T are final. A word must pass through both in order.', 'L(RT) = L(R)L(T)', 'R', 'ε', 'T'], ['For star, allow zero or more trips.', 'Add a new start and final. Connect the start to the final and to R by ε. From each old finish, use ε to repeat R or reach the new final.', 'L(R*) = L(R)*', 'Skip R', 'or', 'Enter R → repeat or finish'], ['Every expression is covered.', 'We built machines for the basic expressions and for each operation that combines them. By structural induction every RE has an ε-NFA. Subset construction with ε-closure gives an equivalent DFA.', 'Every RE describes a regular language', 'RE → ε-NFA', 'ε-closure and subsets', 'DFA']]
}];
export const applications: Application[] = [{
  id: 'equal',
  title: 'aⁿbⁿ',
  ref: '1:Q3(c) 8:Q4(a) 12:Q3(c) 34:Q4(b) 35:Q4(a) 38:Q3(b.i) 42:Q3(b)',
  rule: 'Equal numbers of a and b, all a’s first. The same proof covers n ≥ 0 and n ≥ 1.',
  word: 'aⁿbⁿ',
  choose: 'Pick p of each letter. Both counts start equal.',
  i: 0,
  out: 'aᵖ⁻ᵗ bᵖ',
  why: 'Removing t a’s leaves p − t a’s and p b’s. Since t ≥ 1, the two counts cannot match.',
  make: p => 'a'.repeat(p) + 'b'.repeat(p),
  accept: w => /^a*b*$/.test(w) && symbolCount(w, 'a') === symbolCount(w, 'b')
}, {
  id: 'twice',
  title: '0ⁿ1²ⁿ   (n ≥ 1)',
  ref: '',
  rule: 'There must be twice as many 1s as 0s.',
  word: '0ᵖ1²ᵖ',
  choose: 'Start with p zeros and exactly 2p ones.',
  i: 0,
  out: '0ᵖ⁻ᵗ 1²ᵖ',
  why: 'Now we need 2(p − t) ones. We still have 2p, which is too many.',
  make: p => '0'.repeat(p) + '1'.repeat(2 * p),
  accept: w => /^0+1+$/.test(w) && symbolCount(w, '1') === 2 * symbolCount(w, '0')
}, {
  id: 'mirror',
  title: 'wwᴿ   (w ∈ {a,b}*)',
  ref: '38:Q3(b.ii)',
  rule: 'The second half must be the reverse of the first half.',
  word: 'aᵖbb aᵖ',
  choose: 'Take w = aᵖb. Its reverse is baᵖ. Join them. The middle bb separates the two equal runs of a’s.',
  i: 0,
  out: 'aᵖ⁻ᵗ bb aᵖ',
  why: 'The left side now has fewer a’s than the right. Reading backwards gives a different word, so it cannot be wwᴿ.',
  make: p => 'a'.repeat(p) + 'bb' + 'a'.repeat(p),
  accept: w => /^[ab]*$/.test(w) && w.length % 2 === 0 && w === [...w].reverse().join('')
}, {
  id: 'more',
  title: 'aⁱbʲ   (i > j)',
  ref: '41:Q4(b)',
  rule: 'There must be more a’s than b’s.',
  word: 'aᵖ⁺¹ bᵖ',
  choose: 'Start with just one extra a. Losing even one a is enough to break the strict inequality.',
  i: 0,
  out: 'aᵖ⁺¹⁻ᵗ bᵖ',
  why: 'Since t ≥ 1, p + 1 − t ≤ p. We have at most as many a’s as b’s.',
  make: p => 'a'.repeat(p + 1) + 'b'.repeat(p),
  accept: w => /^a*b*$/.test(w) && symbolCount(w, 'a') > symbolCount(w, 'b')
}, {
  id: 'less',
  title: '0ⁿ1ᵐ   (n ≤ m)',
  ref: '24:Q4(c.i)',
  rule: 'There must be at least as many 1s as 0s.',
  word: '0ᵖ1ᵖ',
  choose: 'Equal counts are allowed. Start exactly at that boundary.',
  i: 2,
  out: '0ᵖ⁺ᵗ 1ᵖ',
  why: 'Removing zeros would still work. Repeat y instead. Now p + t > p, so we have more zeros than ones.',
  make: p => '0'.repeat(p) + '1'.repeat(p),
  accept: w => /^0*1*$/.test(w) && symbolCount(w, '0') <= symbolCount(w, '1')
}, {
  id: 'outer',
  title: '0ⁿ1ᵐ2ⁿ   (n, m ≥ 1)',
  ref: '24:Q4(c.ii)',
  rule: 'The first and last blocks must have equal lengths. Any positive number of 1s is allowed.',
  word: '0ᵖ 1 2ᵖ',
  choose: 'Choose n = p and m = 1. Only the first and last counts must match.',
  i: 0,
  out: '0ᵖ⁻ᵗ 1 2ᵖ',
  why: 'Only the zeros change. We have p − t zeros but still p twos. The outer counts differ.',
  make: p => '0'.repeat(p) + '1' + '2'.repeat(p),
  accept: w => /^0+1+2+$/.test(w) && symbolCount(w, '0') === symbolCount(w, '2')
}, {
  id: 'prime',
  title: 'aʲ   (j is prime)',
  ref: '',
  rule: 'The length must be a prime number.',
  word: 'a^q, q prime and q ≥ p',
  choose: 'There are arbitrarily large primes. Pick a prime q at least as large as p. This guarantees a valid long word.',
  i: 'q+1',
  out: '|xy^{q+1}z| = q + qt = q(1 + t)',
  why: 'The new length has factors q ≥ 2 and 1 + t ≥ 2. It is composite. This is why we repeat y exactly q + 1 times.',
  make: p => 'a'.repeat(nextPrime(p)),
  accept: w => /^a+$/.test(w) && isPrime(w.length)
}];

export function symbolCount(w: string, c: string) {
  return [...w].filter(x => x === c).length;
}

export function isPrime(n: number) {
  if (!Number.isInteger(n) || n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}

/** Highest pumping length p for which every split of the `prime` witness stays within the t * i <= 2000 step limit. */
export const PRIME_MAX_P = 43;

export function nextPrime(p: number) {
  if (!Number.isInteger(p) || p < 1 || p > 2000) throw new StepLimit();
  while (!isPrime(p)) p++;
  return p;
}

export function pumpWord(q: Application, p: number, x: number, t: number, i: number) {
  if (![p, x, t, i].every(Number.isSafeInteger) || p < 1 || x < 0 || t < 1 || x + t > p || i < 0) throw new Error('Invalid pumping split');
  if (p > 128 || t * i > 2000) throw new StepLimit();
  const w = q.make(p),
    a = w.slice(0, x),
    b = w.slice(x, x + t),
    c = w.slice(x + t),
    u = a + b.repeat(i) + c;
  return {
    w,
    a,
    b,
    c,
    u,
    ok: q.accept(u)
  };
}

export function proofFrames(q: Proof | Application) {
  if (!q.make && q.steps === true) return pumpingSteps.map(([title, desc, formula, tag]) => ({
    title,
    desc,
    formula,
    tag,
    caption: 'Key idea'
  }));
  if (q.make) return applicationFrames(q);
  if (q.steps === true) return [];
  return q.steps.map(([title, desc, formula, ...lines], idx) => ({
    title,
    desc,
    formula,
    lines,
    tag: 'Proof · ' + (idx + 1),
    caption: 'Write this'
  }));
}
export const pumpingProblems = [pumpingTheorem, ...applications];
