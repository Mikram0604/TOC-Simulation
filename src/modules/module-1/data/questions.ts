import { januaryNfa, nfaNotes } from './nfaQuestions';
import type { Automaton } from '../automaton';
import { SOLVED_EXAMPLES } from './solved';

export const topics = {
  dfa: 'DFA Simulator', nfa: 'NFA Simulator', epsilon: 'ε-NFA Simulator',
  'nfa-to-dfa': 'NFA → DFA', minimize: 'DFA Minimization',
};
export type Topic = keyof typeof topics;
export interface Question {
  id: string;
  source: string;
  prompt: string;
  machine: Automaton;
  words: string[];
  rule?: string;
  pairs?: boolean;
  given?: boolean;
  givenFormat?: 'diagram' | 'table';
  notice?: string;
  explanation?: string;
}

function note(id: string): Question {
  const e = SOLVED_EXAMPLES.find(x => x.id === 'ex-' + id)!;
  const machine = e.automaton ?? e.additionalAlternative!.automaton;
  const samples = e.automaton ? e.verifyStrings : e.additionalAlternative!.verifyStrings;
  const starters:Record<string,string>={'1':'aba','2':'ba','3':'1011','4':'0011','28':'001','29':'ab','30':'010','31':'101','32':'bb','27':'1010'};
  const words = [...new Set([starters[id] ?? '',...samples.map(s => s.input), ...e.samplesInL, ...e.samplesNotInL])]
    .filter(w => w && [...w].every(s => machine.alphabet.includes(s)));
  return {
    id: e.id, rule: id, source: e.numberLabel + ' · ' + e.notesPages,
    prompt: +id>=19 && +id<=22 ? 'Design a DFA over {a, b} where '+e.problemStatement.slice(e.problemStatement.lastIndexOf('where ')+6)+' Here |w| means the length of the word.' : id === '14' ? 'Design a DFA over {a, b} with an odd number of a’s and an even number of b’s.' : e.problemStatement,
    machine, words, pairs: id === '35',
    given: e.group === 'nfa-to-dfa' || e.group === 'minimization',
    notice: id === '16i' ? 'The notes give only the question. This is a worked solution.'
      : id === '27' ? 'This diagram from the notes misses overlapping matches. Try 1010. It contains both patterns, so it should pass. Compare the corrected machine below.'
      : id === '14' ? 'The wording in the notes repeats b. This question follows the diagram.' : undefined,
  };
}

function table(kind: Automaton['kind'], alphabet: string, finals: string[], rows: Record<string,string[]>): Automaton {
  const states = Object.keys(rows);
  const symbols = [...alphabet, 'ε'];
  return { kind, alphabet: [...alphabet], start: states[0]!, states, finals,
    transitions: states.flatMap(from => rows[from]!.flatMap((cell,i) =>
      cell ? [{from, symbol: symbols[i]!, to: cell.split(' ')}] : [])) };
}
const ordered = table('ENFA','abc',['q2'],{
  q0:['q0','','','q1'], q1:['','q1','','q2'], q2:['','','q2'],
});
const freeMove = table('ENFA','ab',['3'],{'1':['2','1'],'2':['','','3'],'3':['3','3']});
const ends01 = table('NFA','01',['q2'],{q0:['q0 q1','q0'],q1:['','q2'],q2:[]});
const contains01 = table('NFA','01',['q2'],{q0:['q0 q1','q0'],q1:['','q2'],q2:['q2','q2']});
const finite = table('NFA','01',['f'],{
  s:['a d','b'], a:['','b'], b:['c'], c:['','f'], d:['','e'], e:['','f'], f:[],
});
const older='Jun/Jul 2024 · 18CS54 · ';
const summer = 'Jun/Jul 2026 · ';
const winter = 'Dec 2025/Jan 2026 · BCS503 · ';
const june = 'Jun/Jul 2025 · ';
const jan = 'Dec 2024/Jan 2025 · ';
const bcs = summer + 'BCS503 · ';
const cs = summer + '21CS51 · ';
function repeat(id:string, source:string): Question {
  return {...note(id), id:'paper-'+id, source, notice:undefined};
}
function paper(id:string, source:string, prompt:string, machine:Automaton, words:string[], given=true):Question {
  return {id, source, prompt, machine, words, given, rule:id};
}
export const papers: Record<Topic, Question[]> = {
  dfa: [
    repeat('7',bcs+'Q1(a)(ii)'), repeat('21',cs+'Q1(b)(i)'),
    paper('ends-ab',cs+'Q1(b)(ii)','Design a DFA over {a, b} that accepts strings ending in ab.',
      table('DFA','ab',['q2'],{q0:['q1','q0'],q1:['q1','q2'],q2:['q1','q0']}),['aab','aba','bab'],false),
    repeat('15i',winter+'Q1(b)(i)'),repeat('15iii',winter+'Q1(b)(ii)'),
    repeat('18',winter+'Q2(b) · '+jan+'BCS503 · Q2(b)'),
    repeat('15ii',june+'BCS503 · Q1(c)(i)'),
    paper('length3',june+'BCS503 · Q1(c)(ii)','Design a DFA for binary strings whose length is a multiple of 3.',
      table('DFA','01',['q0'],{q0:['q1','q1'],q1:['q2','q2'],q2:['q0','q0']}),['101','11','001110'],false),
    repeat('16i',jan+'BCS503 · Q1(b)(i)'),repeat('16ii',jan+'BCS503 · Q1(b)(ii)'),repeat('16iv',jan+'BCS503 · Q1(b)(iii)'),
    paper('abb',older+'Q1(b)(i)','Design a DFA for words over {a, b} ending in abb.',table('DFA','ab',['q3'],{q0:['q1','q0'],q1:['q1','q2'],q2:['q1','q3'],q3:['q1','q0']}),['babb','abba'],false),
    paper('prefix',older+'Q1(b)(ii)','Design a DFA for binary strings beginning with 01.',table('DFA','01',['q2'],{q0:['q1','trap'],q1:['trap','q2'],q2:['q2','q2'],trap:['trap','trap']}),['010','101'],false),
    paper('110',older+'Q1(b)(iii)','Design a DFA for binary strings containing 110.',table('DFA','01',['q3'],{q0:['q0','q1'],q1:['q0','q2'],q2:['q3','q2'],q3:['q3','q3']}),['1110','101'],false),
    repeat('12','Jun/Jul 2023 · 18CS54 · Q1(c)(i)'),
  ],
  nfa: [
    paper('finite',winter+'Q2(a)','Design an NFA that accepts exactly 0101, 101 and 011.',
      finite,['0101','101','011','010','1011'],false),
    januaryNfa,
  ],
  epsilon: [
    paper('ordered',jan+'BCS503 · Q2(c) · Design part','Build an ε-NFA that accepts zero or more a’s, then zero or more b’s, then zero or more c’s.',
      ordered,['aabbc','bc','ac','ba'],false),
    paper('free','Jun/Jul 2024 · 21CS51 · Q2(b)(i)','Find the ε-closure of each state. Where can you go without reading a letter?',freeMove,['ba','bb','abb']),
    {...repeat('32',bcs+'Q2(b) · ε-closure part'),prompt:'Find the ε-closure of P, Q and R in this machine.'},
  ],
  'nfa-to-dfa': [
    repeat('30',bcs+'Q1(b) · '+jan+'BCS503 · Q1(c)'),
    {...repeat('32',bcs+'Q2(b) · '+winter+'Q2(c)'),prompt:'Find each ε-closure, then convert the ε-NFA to a DFA.'},
    paper('ends01',cs+'Q1(c)','Convert this NFA into a DFA that accepts the same strings.',ends01,['101','010']),
    repeat('28',winter+'Q1(c) · '+june+'21CS51 · Q1(c) · '+jan+'21CS51 · Q1(b) · Jan/Feb 2023 · 18CS54 · Q2(a)'),
    paper('contains01',june+'BCS503 · Q2(a)','Convert this NFA to an equivalent DFA.',contains01,['010','110']),
    paper('ordered-dfa',june+'BCS503 · Q2(b)','Convert this ε-NFA to a DFA.',ordered,['abc','bac']),
    paper('free-dfa','Jun/Jul 2024 · 21CS51 · Q2(b)','Find each ε-closure and convert this machine into a DFA.',freeMove,['ba','bb']),
    paper('cycle',older+'Q2(a)(i)','Convert this NFA to a DFA.',table('NFA','01',['q1'],{q0:['q1'],q1:['q0','q1 q2'],q2:['q2','q1']}),['011','00']),
    paper('pqr',older+'Q2(a)(ii)','Construct the equivalent DFA for this ε-NFA.',table('ENFA','abc',['r'],{p:['','q','r','q r'],q:['p','r','p q'],r:[]}),['ab','cb']),
  ],
  minimize: [
    paper('five',cs+'Q2(a)','Construct a minimized DFA for the five states shown below.',
      table('DFA','ab',['q4'],{q0:['q1','q3'],q1:['q2','q4'],q2:['q1','q4'],q3:['q2','q4'],q4:['q4','q4']}),['ab','aa','bb']),
    {...paper('eight',june+'21CS51 · Q2(a)','Use table filling to identify equivalent states and minimize this DFA. C is the only final state.',
      table('DFA','ab',['C'],{A:['B','F'],B:['G','C'],C:['A','C'],D:['C','G'],E:['H','F'],F:['C','G'],G:['G','E'],H:['G','C']}),['ab','ba','aa']),pairs:true},
    repeat('33',older+'Q2(b)'),
    paper('nine','Jun/Jul 2023 · 18CS54 · Q2(b)','Minimize this DFA with final states C, F and I.',
      table('DFA','ab',['C','F','I'],{A:['B','E'],B:['C','F'],C:['D','H'],D:['E','H'],E:['F','I'],F:['G','B'],G:['H','B'],H:['I','C'],I:['A','E']}),['aa','ab','aaa']),
  ],
};

// Four notebook questions are shown exactly as written in the supplied photos.
// Keep the original IDs and machines, which are also used by the exam paper list.
const notebookConversions: Record<string, Pick<Question, 'prompt' | 'givenFormat' | 'source'>> = {
  'ex-28': { prompt: 'Convert the given NFA to DFA', givenFormat: 'diagram', source: 'Ex 28 · p. 35–37 · Q1' },
  'ex-29': { prompt: 'Convert the given NFA to DFA.', givenFormat: 'diagram', source: 'Ex 29 · p. 37–39' },
  'ex-30': { prompt: 'Construct the given NFA to DFA.', givenFormat: 'table', source: 'Ex 30 · p. 39–41 · Jan 2025 · 7 marks' },
  'ex-31': { prompt: 'Define NFA, Convert the following NFA to its equivalent DFA.', givenFormat: 'diagram', source: 'Ex 31 · p. 42 · Model Question Paper' },
};

// The photographs use the same transition rules as Examples 33–35.
// Give each photo its own route and show the original machine as a diagram.
const minimizationPhotos:Question[] = [
  { ...note('33'), id:'photo-equivalent-classes', source:'Photo 1 · Equivalent states and classes',
    prompt:'Minimize the given FA.', givenFormat:'diagram' },
  { ...note('34'), id:'photo-group-splitting', source:'Photo 2 · Partition refinement',
    prompt:'Minimize the given DFA.', givenFormat:'diagram' },
  { ...note('35'), id:'photo-table-filling', source:'Photo 3 · Myhill–Nerode',
    prompt:'Minimize the DFA using the table-filling method.', givenFormat:'diagram' },
];

export function questions(topic:Topic) {
  if (topic === 'nfa') return {notes: nfaNotes, pyqs: papers.nfa};
  const notes = SOLVED_EXAMPLES.filter(e => e.group === (topic === 'epsilon' ? 'nfa' : topic === 'minimize' ? 'minimization' : topic))
    .map(e => ({ ...note(e.id.slice(3)), ...notebookConversions[e.id] }));
  return {notes:topic==='minimize' ? [...notes,...minimizationPhotos] : notes, pyqs: papers[topic]};
}
