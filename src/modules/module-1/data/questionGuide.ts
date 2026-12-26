import type { Question, Topic } from './questions';

const rules: Record<string,string> = {
  '1':'Look at the first letter only. If it is a, the word passes. For example, ab passes and ba fails.',
  '2':'Look at the last letter. The word ba ends in a, so it passes. The word ab ends in b, so it fails.',
  '3':'Check the first three digits. They must be 1, then 0, then 1. Any digits can follow.',
  '4':'Find a 0 immediately followed by a 1 anywhere in the word. For example, 101 contains 01.',
  '5':'Count all the letters. A length of 0, 2, 4 or another even number passes.',
  '6':'Count all the letters. A length of 1, 3, 5 or another odd number passes.',
  '7':'Pair up the a’s and then the b’s. All the a’s must have partners, with one b left over. Try aab.',
  '8':'Pair up the a’s and then the b’s. One a must be left over, and all the b’s must have partners. Try abb.',
  '9':'Count just the a’s. There must be 0, 2, 4 or another even number of them. Ignore the b’s.',
  '10':'Count just the b’s. There must be 1, 3, 5 or another odd number of them. Ignore the a’s.',
  '11':'Count the a’s and b’s separately. Both counts must be even. The word abab has two of each.',
  '12':'Count the a’s and b’s separately. Both counts must be odd. The word ab has one of each.',
  '15i':'Start with one 0, write 1, 3, 5 or another odd number of ones, then finish with one 2. Try 012 or 01112.',
  '15ii':'Find two zeros followed immediately by a one. For example, 1001 passes because its last three digits are 001.',
  '15iii':'Look for 001 anywhere. If it appears even once, the word fails. For example, 010 passes and 001 fails.',
  '16i':'Look for a, b and a together in that order. The word baba passes because it ends in aba.',
  '16ii':'Count the b’s. You can have up to three. The fourth b makes the word fail, no matter how many a’s you add.',
  '16iv':'Each letter must differ from the one before it. For example, aba passes, but abb has two b’s in a row.',
  '17':'Read the digits as a binary number. It must divide by 3 with nothing left over. For example, 110 means 6, so it passes.',
  '18':'Read the digits as a binary number. It must divide by 5 with nothing left over. For example, 1010 means 10, so it passes.',
  '23':'Use two or three a’s first. After that you can add as many b’s as you like, including none.',
  '24':'There are two ways to pass. The whole word can be aba, or its length can be even, like ab or aabb.',
  '25':'Find abbaa or baba anywhere in the word. Either one is enough.',
  '26':'Find aaba, bbb or ababa anywhere in the word. One match is enough.',
  '27':'Find both 101 and 010. They can share digits. The notes miss this in 1010, so you can compare the corrected machine below.',
  'ends-ab':'Only the last two letters matter. They must be a followed by b. Try aab and aba.',
  'length3':'Count the digits in groups of three. If no digits are left over, the word passes.',
  'abb':'The last three letters must be abb. For example, babb passes, but abba fails.',
  'prefix':'Read the first two digits. They must be 0 then 1. The rest can be anything.',
  '110':'Look for two ones followed immediately by a zero. The pattern can be anywhere in the word.',
  'finite':'Follow every possible arrow for each digit. Only the three complete words in the question should pass.',
  'ordered':'Write the a’s first, then the b’s, then the c’s. You may skip any letter, but you cannot go back to an earlier one.',
};

export function questionGuide(q:Question,topic:Topic):string {
  const m=q.machine;
  if (topic==='minimize') {
    return 'Start at '+m.start+'. Find which circles you can reach. '+
      (q.pairs ? 'Compare two circles at a time.' : 'Group circles by where their arrows go.')+
      ' Merge them only if every word gives the same pass or fail result.';
  }
  if (topic==='epsilon' && q.given) {
    return 'Start from each circle in turn. List that circle and all the circles you can reach using only ε arrows. This list is its ε-closure.';
  }
  if (topic==='nfa-to-dfa') {
    const definition = q.id==='ex-31'
      ? 'An NFA is a nondeterministic finite automaton. For one state and one symbol, it can have zero, one or many next states. '
      : '';
    const start = m.kind==='ENFA'
      ? 'First, find which states you can reach using only ε arrows.'
      : 'Start with {'+m.start+'}.';
    return definition + start + ' For each symbol, group all destinations into one DFA state. A group is final if it contains '+m.finals.join(' or ')+'.';
  }
  if (topic==='nfa' && q.explanation) return q.explanation;
  const key=q.rule ?? '';
  const condition:Record<string,string>={'19':'at least as large as','20':'no larger than','21':'larger than','22':'equal to'};
  if (condition[key]) return 'Count the letters. Divide that count by 3 and by 2. The remainder after dividing by 3 must be '+condition[key]+' the remainder after dividing by 2.';
  return rules[key==='13'?'7':key==='14'?'8':key] ?? '';
}
