import { NFA_PRESETS } from './presets';
import { buildAutomaton } from '../engine/automaton';
import type { Automaton } from '../automaton';
import type { Question } from './questions';

// Each row contains the possible destinations in alphabet order. An empty
// cell means that this path stops, even when another path can continue.
function machine(alphabet: string, finals: string[], rows: Record<string,string[]>): Automaton {
  const states = Object.keys(rows);
  const symbols = [...alphabet, 'ε'];
  return {
    kind: Object.values(rows).some(row => row[alphabet.length]) ? 'ENFA' : 'NFA',
    states, alphabet: [...alphabet], start: states[0]!, finals,
    transitions: states.flatMap(from => rows[from]!.flatMap((cell,i) =>
      cell ? [{from, symbol: symbols[i]!, to: cell.split(' ')}] : [])),
  };
}

const fourthFromEnd: Question = {
  id: 'nfa-fourth-a', source: 'Class notes · Fourth from the end',
  prompt: 'Design an NDFSM which accepts the language L = {w ∈ {a, b}* | the fourth character from the end is a}.',
  explanation: 'Count four places from the right. Each time you read a, one path can guess it is the right one. That path needs exactly three more letters. Try abbb and baaa.',
  machine: machine('ab', ['q4'], {
    q0:['q0 q1','q0'], q1:['q2','q2'], q2:['q3','q3'], q3:['q4','q4'], q4:[],
  }),
  words: ['abbb','baaa','baabb','aba'], rule: 'nfa-fourth-a',
};

const abcabb: Question = {
  id: 'nfa-abcabb', source: 'Class notes · Finding abcabb',
  prompt: 'Design an NDFSM which accepts the language L = {w ∈ {a, b, c}* | ∃ x, y ∈ {a, b, c}* (w = xabcabby)}.',
  explanation: 'Look for abcabb in one continuous block. The letters before it are x and the letters after it are y. Either part can be empty. Once a path finds abcabb, it stays in the final state.',
  machine: machine('abc', ['q6'], {
    q0:['q0 q1','q0','q0'], q1:['','q2'], q2:['','','q3'], q3:['q4'],
    q4:['','q5'], q5:['','q6'], q6:['q6','q6','q6'],
  }),
  words: ['abcabb','abcab','cabcabba','aabcabb'], rule: 'nfa-abcabb',
};

const eitherBlock: Question = {
  id: 'nfa-abbaa-baba', source: 'Class notes · Two possible patterns',
  prompt: 'Design an NDFSM which accepts the language L = {w ∈ {a, b}* | ∃ x, y ∈ {a, b}* ((w = xabbaay) ∨ (w = xbabay))}.',
  explanation: 'The sign ∨ means “or”. Look for abbaa or baba anywhere in the string. One match is enough. The start state keeps a path ready to try again at each new letter.',
  machine: machine('ab',['q4','q8'],{
    S:['S q0','S q5'], q0:['','q1'], q1:['','q2'], q2:['q3'], q3:['q4'], q4:['q4','q4'],
    q5:['q6'], q6:['','q7'], q7:['q8'], q8:['q8','q8'],
  }),
  words: ['abbaa','baba','abbab','ababaa'], rule: '25',
};

const optionalA: Question = {
  id: 'nfa-optional-a', source: 'Class notes · ε-NFA · Optional a',
  prompt: 'Design an NDFSM for the language L = {w ∈ {a, b}* | w is made up of an optional a followed by aa followed by zero or more b’s}.',
  explanation: 'Take the ε arrow from q0 to q1 to skip the optional a, or take the a arrow to use it. Then read two more a’s. At q3 you can stop or read as many b’s as you like.',
  machine: machine('ab', ['q3'], {
    q0:['q1','','q1'], q1:['q2'], q2:['q3'], q3:['','q3'],
  }),
  words: ['aabb','aaa','ab','aaaa','aa'], rule: 'nfa-optional-a',
};

const evenOrAba: Question = {
  id: 'nfa-even-aba', source: 'Class notes · ε-NFA · Two ways to accept',
  prompt: 'Design an NDFSM which accepts the language L = {w ∈ {a, b}* | w = aba or |w| is even}.',
  explanation: 'The two ε arrows let us try both rules before reading the first letter. From q1, check for exactly aba. From q5, switch between even and odd length. Either path can accept.',
  machine: machine('ab', ['q4','q5'], {
    q0:['','','q1 q5'], q1:['q2'], q2:['','q3'], q3:['q4'], q4:[],
    q5:['q6','q6'], q6:['q5','q5'],
  }),
  words: ['aba','ab','abb','baab'], rule: 'nfa-even-aba',
};

const threeBlocks: Question = {
  id: 'nfa-three-blocks', source: 'Class notes · ε-NFA · Three possible patterns',
  prompt: 'Construct an NDFSM to accept the language L = {w ∈ {a, b}* | w contains at least one instance of aaba, bbb, or ababa}.',
  explanation: 'From S, take the three ε arrows without using a letter. The paths starting at q0, q5 and q9 look for aaba, bbb and ababa respectively. One match is enough.',
  machine: machine('ab', ['q4','q8','q14'], {
    S:['','','q0 q5 q9'],
    q0:['q0 q1','q0'], q1:['q2'], q2:['','q3'], q3:['q4'], q4:['q4','q4'],
    q5:['q5','q5 q6'], q6:['','q7'], q7:['','q8'], q8:['q8','q8'],
    q9:['q9 q10','q9'], q10:['','q11'], q11:['q12'], q12:['','q13'], q13:['q14'], q14:['q14','q14'],
  }),
  words: ['aaba','bbb','ababa','abba','babbba'], rule: '26',
};

const bothBlocks: Question = {
  id: 'nfa-both', source: 'Class notes · Overlapping patterns',
  prompt: 'Construct an NDFSM to accept the language L = {w ∈ {0, 1}* | w contains both 101 and 010 as substrings}.',
  explanation: 'One path looks for 101 first and another looks for 010 first. Each must also find the other pattern. Both patterns may share digits.',
  notice: 'The diagram in the photo misses overlaps. In 1010, the first three digits are 101 and the last three are 010. The simulation accepts it.',
  // Reuse the last two digits of the first match as the beginning of
  // the other pattern. The ordinary branches still handle separated matches.
  machine: machine('01', ['q6','q12'], {
    q0:['q0 q7','q0 q1'],
    q1:['q2'], q2:['','q3 q5'], q3:['q3 q4','q3'], q4:['','q5'], q5:['q6'], q6:['q6','q6'],
    q7:['','q8'], q8:['q9 q11'], q9:['q9','q9 q10'], q10:['q11'], q11:['','q12'], q12:['q12','q12'],
  }),
  words: ['1010','0101','1010010','101','010'], rule: '27',
};

function exercise(id: string, source: string, prompt: string, explanation: string): Question {
  const preset = NFA_PRESETS.find(p=>p.id===id)!;
  return {
    id, source, prompt, explanation, rule:id,
    machine: buildAutomaton(preset.draft).automaton,
    words: preset.sampleInputs!.map(s=>s.value),
  };
}

export const januaryNfa = exercise('nfa-jan-2025', 'Jan 2025 · NFA practice',
  'Trace the NFA with states P, Q, R and S. Which strings reach the final state S?',
  'At P, a 0 can start a path through Q. Either digit takes Q to R. Another 0 then reaches S, so a block of 000 or 010 anywhere in the input is enough.');
januaryNfa.given = true;

export const nfaNotes: Question[] = [
  exercise('nfa-ends-01','NFA practice · Last two symbols',
    'Design an NFA over {0, 1} that accepts strings ending in 01.',
    'At every 0, one path keeps looking and another tries to finish with 01. That second path needs a 1 and then the end of the input.'),
  exercise('nfa-2nd-from-end','NFA practice · Second from the right',
    'Design an NFA over {0, 1} that accepts strings whose second symbol from the right is 1.',
    'A 1 can start a new path. That path must read exactly one more digit, either 0 or 1, before the input ends.'),
  fourthFromEnd, abcabb, eitherBlock, bothBlocks, optionalA, evenOrAba, threeBlocks,
];
