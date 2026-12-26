import type { ExperimentDefinition, QuestionBankGroup, QuestionBankItem } from '@/shared/types';
import { TM_PRESETS } from '../engine/turingMachine';
import { PCP_PRESETS } from '../engine/undecidability';

interface Check {
  title: string;
  formula?: string;
  prompt: string;
  choices: [string, string, string];
  correct: 0 | 1 | 2;
  why: string;
}

const checks: Record<string, Check> = {
  'qb-q1a-0n1n': {
    title: 'Design a Turing machine and verify 0011',
    prompt: 'For the input 0011, what is the value of n?',
    choices: ['1', '2', '4'], correct: 1,
    why: 'There are two 0s followed by two 1s. The exponent n counts each group separately.',
  },
  'qb-q2b-0n1n2n': {
    title: 'Construct a TM and trace 000111222',
    prompt: 'What does one complete marking pass match?',
    choices: ['One 0, one 1 and one 2', 'All the 0s', 'Only a 1 and a 2'], correct: 0,
    why: 'Each pass marks a triple with X, Y and Z. Three passes account for all nine symbols.',
  },
  'qb-q3a-basic-anbn': {
    title: 'Explain the basic TM and trace aabb',
    prompt: 'If X marks an a, which letter must the machine find next to make a pair?',
    choices: ['Another a', 'A blank', 'An unmarked b'], correct: 2,
    why: 'Each a needs its own b. The machine scans right and marks that b with Y.',
  },
  'qb-q3b-anbncn': {
    title: 'Draw the state diagram and verify aabbcc',
    prompt: 'How many complete a, b, c triples are in aabbcc?',
    choices: ['1', '2', '3'], correct: 1,
    why: 'Each of the three letters occurs twice, so n = 2.',
  },
  'qb-anbncn-ge0': {
    title: 'Check the empty input ε',
    prompt: 'What word is obtained when n = 0?',
    choices: ['ε', 'abc', 'B'], correct: 0,
    why: 'Zero copies of every letter give the empty word ε. B denotes a blank tape cell.',
  },
  'qb-palindrome-ab': {
    title: 'Construct a palindrome machine and trace abbbba',
    prompt: 'Which symbols should the machine compare first in abbbba?',
    choices: ['The first a and first b', 'The two middle b’s', 'The first and last a'], correct: 2,
    why: 'A palindrome reads the same in reverse. Compare the two ends, then work inward.',
  },
  'qb-contains-001': {
    title: 'Find the substring 001 in 10010',
    prompt: 'After reading 00, which next symbol completes the pattern?',
    choices: ['0', '1', 'B'], correct: 1,
    why: 'Reading 1 completes 001. A further 0 keeps the last two 0s available for a new match.',
  },
  'qb-q1bi-multitape': {
    title: 'Trace a two-tape Turing machine', formula: 'L = { 0ⁿ1ⁿ | n ≥ 1 }',
    prompt: 'How many read/write heads does a two-tape TM have?',
    choices: ['One shared head', 'Two independent heads', 'Four heads'], correct: 1,
    why: 'Each tape has its own head. Both heads receive instructions from the same finite control.',
  },
  'qb-q1bii-ntm': {
    title: 'Explore nondeterministic branches', formula: 'L = {a,b}*aba{a,b}*',
    prompt: 'How many branches must reach an accepting state?',
    choices: ['At least one', 'Every branch', 'More than half'], correct: 0,
    why: 'One accepting path is sufficient, even if all the other paths fail.',
  },
  'qb-q5ii-lba': {
    title: 'Trace a linear bounded automaton', formula: 'L = { aⁿbⁿcⁿ | n ≥ 1 }',
    prompt: 'What limits the space this LBA can use?',
    choices: ['The number of states', 'A timer', 'The two end markers'], correct: 2,
    why: 'The head cannot cross ¢ or $. The input lies between these markers.',
  },
  'qb-q2ai-re-lang': {
    title: 'Recognize a recursively enumerable language', formula: 'L ∈ RE',
    prompt: 'What must a recognizer do for a word that belongs to L?',
    choices: ['Run forever', 'Halt and accept', 'Halt and reject'], correct: 1,
    why: 'A recognizer must eventually accept every member. It may loop on a nonmember.',
  },
  'qb-q2aii-halting': {
    title: 'Prove the halting problem is undecidable', formula: 'HALT = { ⟨P, I⟩ | P halts on I }',
    prompt: 'If HM predicts that the inverted program will halt, what does that program do?',
    choices: ['It loops forever', 'It halts', 'It returns YES'], correct: 0,
    why: 'The inverted program deliberately does the opposite of the prediction. Either prediction leads to a contradiction.',
  },
  'qb-q6ii-undecidability': {
    title: 'Compare recursive and RE languages', formula: 'Recursive ⊊ RE',
    prompt: 'Which machine must stop on every input?',
    choices: ['Any recognizer', 'Any Turing machine', 'A decider'], correct: 2,
    why: 'A decider always gives a yes or no answer in finite time. A recognizer may keep running.',
  },
  'qb-q5i-pcp-note': {
    title: 'Explain the Post Correspondence Problem', formula: 'Aᵢ₁ ⋯ Aᵢₖ = Bᵢ₁ ⋯ Bᵢₖ, k ≥ 1',
    prompt: 'What makes a nonempty sequence of dominoes a PCP solution?',
    choices: ['The rows are the same length', 'The two strings are identical', 'Every tile appears once'], correct: 1,
    why: 'Both rows must match symbol for symbol. Tiles can be reused or omitted.',
  },
  'qb-pcp-ex1': {
    title: 'Find a matching domino sequence',
    prompt: 'After choosing tile 1 (aa / aab), which row has an extra b?',
    choices: ['Top', 'Neither row', 'Bottom'], correct: 2,
    why: 'Both rows begin with aa. The bottom row has one more symbol, b.',
  },
  'qb-pcp-q1': {
    title: 'Solve the binary domino puzzle',
    prompt: 'Which tile has 10111 on top and 10 below?',
    choices: ['Tile 2', 'Tile 1', 'Tile 3'], correct: 0,
    why: 'Tile 2 is 10111 / 10. Its rows agree on the prefix 10.',
  },
  'qb-pcp-q2': {
    title: 'Choose a compatible first tile',
    prompt: 'Why can’t tile 1 (abb / bba) start a solution?',
    choices: ['It is too long', 'Its first letters differ', 'It contains b twice'], correct: 1,
    why: 'Appending tiles cannot change the initial a and b, so the mismatch is permanent.',
  },
  'qb-pcp-q3': {
    title: 'Match two rows using four dominoes',
    prompt: 'Which tile starts with the same letter in both rows?',
    choices: ['Tile 1', 'Tile 3', 'Tile 2'], correct: 2,
    why: 'Tile 2 is a / ab. Both rows start with a, so this prefix can still be extended.',
  },
  'qb-pcp-q4': {
    title: 'Check a proposed sequence and find a match',
    prompt: 'After tile 1 (100 / 1), what must the bottom row catch up with?',
    choices: ['00', '11', '10'], correct: 0,
    why: 'The first 1 already matches. The top still has 00, which tile 3 can supply below.',
  },
  'qb-pcp-q5': {
    title: 'Determine whether a solution exists',
    prompt: 'Compare the lengths on each domino. Which statement holds?',
    choices: ['Every bottom is longer', 'Every top is longer', 'Both lengths are equal'], correct: 1,
    why: 'Each tile adds more symbols on top. This difference grows with every choice.',
  },
};

export interface Problem {
  item: QuestionBankItem;
  group: QuestionBankGroup;
  check: Check;
  formula: string;
  pyq: boolean;
}

export function problemsFor(lab: ExperimentDefinition): Problem[] {
  return (lab.questionBank ?? []).flatMap(group => group.questions.map(item => {
    const presetId = item.launchConfig?.presetId;
    const tm = TM_PRESETS.find(p => p.id === presetId);
    const pcp = PCP_PRESETS.find(p => p.id === presetId);
    const check = checks[item.id];
    const formula = tm?.name ?? check.formula ?? pcp?.dominoes.map(d => d.top + '/' + d.bottom).join('    ·    ') ?? '';
    return { item, group, check, formula, pyq: !!item.examSessions?.length };
  }));
}

// Match both printed superscripts and keyboard notation, e.g. 0ⁿ1ⁿ and 0^n1^n.
function searchable(value: string) {
  return value.normalize('NFKC').toLowerCase().replace(/>=/g, '≥').replace(/[\s^{}]/g, '');
}

export function matchesProblem(problem: Problem, query: string) {
  const { item, check, formula } = problem;
  return searchable([check.title, formula, item.title, item.questionStatement, item.questionNumber,
    item.launchConfig?.input, item.examSessions?.join(' ')].join(' | ')).includes(searchable(query));
}
