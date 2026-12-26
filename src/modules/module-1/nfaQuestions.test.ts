import { expect, it } from 'vitest';
import { questions } from './data/questions';
import { runAutomaton } from './engine';

const { notes, pyqs } = questions('nfa');
type Rule = (word: string) => boolean;
const rules: Record<string, Rule> = {
  'nfa-ends-01': w => w.endsWith('01'),
  'nfa-2nd-from-end': w => w.at(-2)==='1',
  'nfa-jan-2025': w => /000|010/.test(w),
  'nfa-optional-a': w => /^a{2,3}b*$/.test(w),
  'nfa-even-aba': w => w==='aba' || w.length%2===0,
  'nfa-three-blocks': w => /aaba|bbb|ababa/.test(w),
  'nfa-both': w => w.includes('101') && w.includes('010'),
  'nfa-fourth-a': w => w.at(-4) === 'a',
  'nfa-abcabb': w => w.includes('abcabb'),
  'nfa-abbaa-baba': w => w.includes('abbaa') || w.includes('baba'),
  'finite': w => ['0101','011','101'].includes(w),
};

for (const q of [...notes, ...pyqs]) {
  it('traces the language of ' + q.id, () => {
    const matches = rules[q.id]!;
    const cases = new Set(['',...q.words]);
    let level = [''];
    for (let i = 1; i <= (q.id==='nfa-both'?10:6); i++) {
      level = level.flatMap(w => q.machine.alphabet.map(a => w + a));
      for (const word of level) cases.add(word);
    }
    for (const word of cases) {
      const run = runAutomaton(q.machine, word);
      expect(run.accepted, q.id+' / '+(word || 'ε')).toBe(matches(word));
    }
    expect(q.words.some(matches)).toBe(true);
    expect(q.words.some(word=>!matches(word))).toBe(true);
  });
}

it('includes each NFA exercise once',()=>{
  const actual = [...notes, ...pyqs].map(q=>q.id).sort();
  expect(actual).toEqual(Object.keys(rules).sort());
});

it('preserves the exact free moves from the three diagrams',()=>{
  const free = notes.filter(q=>q.machine.kind==='ENFA');
  expect(free.map(q=>q.id)).toEqual(['nfa-optional-a','nfa-even-aba','nfa-three-blocks']);
  const expected = [['q1'],['q1','q5'],['q0','q5','q9']];
  free.forEach((q,i)=>{
    expect(q.source).toContain('ε-NFA');
    expect(q.machine.transitions.filter(t=>t.symbol==='ε')).toEqual([
      {from:q.machine.start,symbol:'ε',to:expected[i]},
    ]);
    const steps=runAutomaton(q.machine,q.words[0]!).steps;
    expect(steps[1]!.inputIndex).toBe(0);
    expect(steps[1]!.currentStates).toEqual([q.machine.start,...expected[i]!]);
  });
});
