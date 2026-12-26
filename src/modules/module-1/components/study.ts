import type {Names} from '../finalNames';
import type {Automaton} from '../automaton';
import {runAutomaton} from '../engine';

export type Part = 'Q'|'Σ'|'δ'|'s'|'F';
export interface Study {
  names?: Names;
  source?: Automaton;
  part?: Part;
  rule?: string;
  subsets?: Map<string,string[]>;
  groups?: string[][];
  pair?: string[];
  partial?: boolean;
  pause?: ()=>void;
}

// Use the simulator itself, including free moves and the empty word. Search
// only if the supplied samples do not illustrate both possible outcomes.
export function examplesFor(machine:Automaton, samples:string[]) {
  const accepted:string[]=[], rejected:string[]=[];
  const seen=new Set<string>();
  const visit=(word:string)=>{
    if(seen.has(word)) return;
    seen.add(word);
    const result=runAutomaton(machine,word);
    if(result.haltedReason==='invalid-input'||result.truncated) return;
    (result.accepted ? accepted : rejected).push(word);
  };
  samples.forEach(visit);
  visit('');
  if(!machine.states.length || (!accepted.length && !rejected.length))return {accepted,rejected};
  const queue=[''];
  for(let i=0;i<queue.length && i<256 && (!accepted.length||!rejected.length);i++){
    for(const a of machine.alphabet){
      const w=queue[i]!+a;
      queue.push(w);
      const result=runAutomaton(machine,w);
      if(result.accepted ? !accepted.length : !rejected.length) visit(w);
    }
  }
  return {accepted,rejected};
}

const start='No input has been read yet.';
const trap='The rule has already been broken. No more symbols can fix this path.';
const even='The number of symbols read is even. Zero counts as even.';
const odd='The number of symbols read is odd.';
const optional=[start,'The optional a was read or skipped. Two more a’s are needed.','One more a is needed.','The required a’s are complete. Only b’s can follow.'];
const aba=['This path is looking for exactly aba.','This path has read a and needs ba.','This path has read ab and needs one more a.','This path has read exactly aba. Another letter stops it.',even,odd];
const scan='Keep scanning. A new match can begin at the next symbol.';
function match(word:string) {
  return [...word].map((_,i)=>'Matched '+word.slice(0,i+1)+'. '+(i+1===word.length
    ? 'The full pattern was found. Later symbols cannot erase it.' : 'This path still needs '+word.slice(i+1)+'.'));
}
function both(first:string,second:string) {
  return ['This path has matched '+first[0]+' and needs '+first.slice(1)+'.',
    'This path has matched '+first.slice(0,2)+' and needs '+first[2]+'.',
    'Found '+first+'. Keep looking for '+second+'.',
    'Found '+first+' and started '+second+'. Next we need '+second.slice(1)+'.',
    'Found '+first+' and matched '+second.slice(0,2)+'. One more '+second[2]+' completes both.',
    'Both 101 and 010 have appeared. Any remaining bits are allowed.'];
}
const blocks=[scan,...match('aaba'),scan,...match('bbb'),scan,...match('ababa')];
const meanings:Record<string,string[]>={
  '1':[start,'The first letter was a. Nothing later can change it.','The first letter was b. This word cannot start with a.'],
  '2':['The word is empty or ends in b.','The most recent symbol was a.'],
  '3':[start,'The first bit was 1. We still need 01.','The first two bits were 10. We need 1 next.','The word starts with 101. Any ending works.',trap],
  '4':['No 01 yet and no 0 waiting for a 1.','The last bit was 0. A 1 now completes 01.',...match('01').slice(-1)],
  '5':[even,odd], '6':[even,odd],
  '9':['An even number of a’s has appeared.','An odd number of a’s has appeared.'],
  '10':['An even number of b’s has appeared.','An odd number of b’s has appeared.'],
  '15i':[start,'After the initial 0 we have an even number of 1s. We need another 1.','We have an odd number of 1s. A 2 can finish the word.','The closing 2 is in place. Stop here.',trap],
  '16ii':['No b has appeared. Up to three b’s are still allowed.','One b so far. Two more are allowed.','Two b’s so far. One more is allowed.','Three b’s so far. Only a’s can follow.','More than three b’s have appeared.'],
  '16iv':[start,'The last letter was a. Another a would break the rule.','The last letter was b. Another b would break the rule.',trap],
  'ends-ab':['There is no partial match for ab.','The word ends in a. A b would finish ab.','The word currently ends in ab.'],
  abb:['There is no partial match for abb.','The word ends in a. We need bb.','The word ends in ab. We need one b.','The word currently ends in abb.'],
  prefix:[start,'The word starts with 0. The next bit must be 1.','The word starts with 01. Any ending works.',trap],
  'intro-ends-ab':[scan,'A possible ending has started with a. We need b next.','The word ends in ab. This path must stop here.'],
  'nfa-ends-01':[scan,'A possible ending has started with 0. We need 1 next.','The word ends in 01. This path must stop here.'],
  'nfa-2nd-from-end':[scan,'This 1 could be second from the end. Read one more bit.','Exactly one bit followed the chosen 1. Stop here.'],
  'nfa-fourth-a':[scan,'This a could be fourth from the end. We need three more letters.','Two more letters must follow.','One more letter must follow.','The chosen a is fourth from the end. Stop here.'],
  'nfa-abcabb':[scan,...match('abcabb')],
  'nfa-jan-2025':[scan,'We found 0. Either bit can come next.','We have 0 and one more bit. A 0 now completes the pattern.','Found 000 or 010. Any ending works.'],
  'nfa-optional-a':optional,'23':optional,
  'nfa-even-aba':['Start both checks without reading a letter.',...aba],
  '24':['Start both checks without reading a letter.',...aba],
  '26':['Start a separate search for each pattern.',...blocks],
  finite:[start,'The initial 0 could begin 0101. We need 101.','This path still needs 01.','This path needs a final 1.','The initial 0 could begin 011. We need 11.','We have 01 and need one final 1.','One of the three complete words was read. No extra bit is allowed.'],
  ordered:['Read a’s, or skip ahead to the b stage for free.','Read b’s, or skip ahead to the c stage for free.','Only c’s can follow.'],
  free:['Read b’s until an a appears.','After reading a, follow the free arrow to the final state.','The machine has seen an a. Both letters are allowed now.'],
  '32':['A free move cannot take us any further.','A free move also reaches P.','Free moves reach Q and then P.'],
};

export function stateMeaning(machine:Automaton,id:string,study:Study={}) {
  if(study.source && study.names){machine=study.source; id=study.names.original(id); }
  const {rule='',subsets}=study;
  const members=subsets?.get(id);
  if(members) return members.length
    ? 'One DFA circle represents '+members.join(' and ')+'. These are all the possible NFA states after the same input.'
    : 'No NFA path survived. This empty set stays empty on every input.';
  if(id.startsWith('['))return 'The original states '+id.slice(1,-1).split(',').join(', ')+' give the same answer for every possible ending. One circle can replace them.';
  const i=machine.states.indexOf(id);
  const known=meanings[rule]?.[i];
  if(known)return known;
  if(rule==='25')return (machine.kind==='ENFA'
    ? ['Start a search for each pattern.',scan,...match('abbaa'),scan,...match('baba')]
    : [scan,...match('abbaa'),...match('baba')])[i]!;
  if(rule==='27')return (machine.kind==='ENFA'
    ? ['Start a path for each possible order.',scan,...both('101','010'),scan,...both('010','101')]
    : [scan,...both('101','010'),...both('010','101')])[i]!;
  if(['7','8','11','12','13','14'].includes(rule)){
    const parity=(odd:boolean)=>odd?'odd':'even';
    const aOdd=+rule<9 ? i>=2 : i===1||i===2;
    const bOdd=+rule<9 ? i%2===1 : i>=2;
    return 'The number of a’s is '+parity(aOdd)+' and the number of b’s is '+parity(bOdd)+'.';
  }
  if(rule==='17'||rule==='18')return 'The binary value so far leaves remainder '+i+' when divided by '+(rule==='17'?3:5)+'.';
  if(rule==='length3')return 'The length so far leaves remainder '+i+' when divided by 3.';
  if(+rule>=19&&+rule<=22)return 'The length leaves remainder '+id[0]+' when divided by 3 and '+id[1]+' when divided by 2.';
  const pattern=({ '15ii':'001','15iii':'001','16i':'aba','110':'110'} as Record<string,string>)[rule];
  if(pattern)return !i ? 'No part of '+pattern+' is waiting to be completed.'
    : i===pattern.length ? 'We found '+pattern+'. '+(rule==='15iii'?'That pattern is forbidden.':'It stays found.')
    : 'The word ends in '+pattern.slice(0,i)+'. We still need '+pattern.slice(i)+'.';
  const edges=machine.transitions.filter(t=>t.from===id && t.to.length);
  if(!edges.length)return study.partial ? 'Watch for arrows from this state as the machine is built.' : 'This path stops here because no arrows leave this state.';
  if(edges.length===machine.alphabet.length && edges.every(t=>t.to.length===1&&t.to[0]===id))
    return 'Every input loops here. The result can no longer change.';
  return edges.map(t=>(t.symbol==='ε'?'For free':'On '+t.symbol)+', go to '+t.to.map(s=>study.names?.name(s)??s).join(' and ')+'.').join(' ');
}

const groupColors=['--accent-primary','--accent-teal','--accent-amber','--accent-pink','--text-secondary','--border-strong'];
export const groupColor=(i:number)=>'var('+groupColors[i%groupColors.length]+')';
