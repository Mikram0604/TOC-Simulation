import {finalNames} from '../finalNames';
import type { Automaton } from '../automaton';
import { getTransitionTargets } from './automaton';
import { minimizeByPartition, minimizeByTableFilling } from './minimization';

export interface Focus {
  from: string[];
  symbol: string;
  to: string[];
}
export interface Frame {
  heading: string;
  message: string;
  items: string[];
  diagram?: Automaton;
  focus?: Focus;
  phase?: string;
  pair?: string[];
  mark?: boolean;
  groups?: string[][];
}
const pairKey = (a:string,b:string) => JSON.stringify([a,b].sort());

export function minimizationSteps(machine:Automaton, pairs:boolean, simplify=false):Frame[] {
  const {rounds, unreachableStates, minimalDfa, stateMapping} = minimizeByPartition(machine);
  const identity = (s:string)=>s;
  const source = simplify ? finalNames(machine).name : identity;
  const output = simplify ? finalNames(minimalDfa).name : identity;
  const group = (states:string[]) => '{'+states.map(source).join(', ')+'}';
  const frames:Frame[]=[];
  const target = (s:string, a:string) => getTransitionTargets(machine,s,a)[0] ?? '∅';
  const alphabet = machine.alphabet;
  const start = machine.start;
  const visited = new Set([start]);
  const edges:Automaton['transitions']=[];
  let groupsForCheck: string[][] | undefined;
  let phase = 'Reachable states';
  function add(heading:string,message:string,items:string[]=[],focus?:Focus,diagram:Automaton=current) {
    frames.push({phase,heading,message,items,focus,diagram,groups:groupsForCheck});
  }
  let current:Automaton = {...machine, states:[start], finals:machine.finals.filter(s=>s===start), transitions:[]};
  const focus = (from:string[], symbol:string):Focus => ({from,symbol,to:from.map(s=>target(s,symbol))});
  const moves = (f:Focus) => f.from.map((s,i)=>source(s)+' —'+f.symbol+'→ '+source(f.to[i]!));

  // Follow each outgoing arrow once, including arrows back to a known state.
  for (const from of visited) {
    for (const symbol of alphabet) {
      const to = target(from,symbol);
      const fresh = !visited.has(to);
      visited.add(to);
      edges.push({from,symbol,to:[to]});
      current={...machine,states:[...visited],finals:machine.finals.filter(s=>visited.has(s)),transitions:[...edges]};
      const reason = to==='∅' && fresh
        ? 'A missing arrow leads to a new dead state. Every input keeps us there.'
        : fresh ? 'This is a new state. We will check its arrows too.'
        : from===to ? 'This arrow loops back to the same state.' : 'We have already found this state. Keep its arrow.';
      add(source(from)+' on '+symbol+' → '+source(to),reason,['Reached '+group([...visited])],focus([from],symbol));
    }
  }
  add('Which states can we reach?',unreachableStates.length
    ? 'No path from '+source(start)+' reaches '+unreachableStates.map(source).join(', ')+'. Remove '+(unreachableStates.length===1?'that state.':'those states.')
    : 'Every state can be reached from '+source(start)+'. Keep them all.',[group([...visited])]);

  if (pairs) {
    phase='Table filling';
    function compare(pair:string[],mark=false) {
      const frame=frames.at(-1)!;
      frame.pair=pair;
      frame.mark=mark;
    }
    const table=minimizeByTableFilling(machine);
    const marked = new Map(table.marks.map(m=>[pairKey(...m.pair),m.round]));
    const states=rounds[0]!.classes.flat();
    for (const mark of table.marks.filter(m=>m.round===0)) {
      const [a,b]=mark.pair;
      const final=machine.finals.includes(a)?a:b;
      add('Mark '+source(a)+' and '+source(b),'Only '+source(final)+' has a double circle. Stopping here gives different answers, so these states cannot merge.',[source(a)+' ≠ '+source(b)]);
      compare([a,b],true);
    }
    // In a round, only pairs marked in earlier rounds can justify a new mark.
    for (let round=1;round<=table.maxRound+1;round++) {
      let count=0;
      for (let i=0;i<states.length;i++) for (const b of states.slice(i+1)) {
        const a=states[i]!;
        if ((marked.get(pairKey(a,b)) ?? Infinity)<round) continue;
        let witness='';
        for (const symbol of alphabet) {
          const f=focus([a,b],symbol);
          const [x,y]=f.to as [string,string];
          const different=(marked.get(pairKey(x,y)) ?? Infinity)<round;
          if (different && !witness) witness=symbol;
          add('Compare '+source(a)+' and '+source(b)+' on '+symbol,
            x===y ? 'Both arrows end at '+source(x)+'. This symbol gives the same result.'
            : different ? 'We already marked '+source(x)+' and '+source(y)+' as different. This symbol tells the two starting states apart.'
            : 'We have not yet proved that '+source(x)+' and '+source(y)+' behave differently.',moves(f),f);
          compare([a,b]);
        }
        if (witness) count++;
        add(witness?'Mark '+source(a)+' and '+source(b):'Leave '+source(a)+' and '+source(b)+' unmarked',
          witness?'Input '+witness+' leads to a pair we already marked. The two states must stay separate.'
            :'None of the inputs separates this pair in this round. We will check again if another pair changes.');
        compare([a,b],!!witness);
      }
      add('Pair check · round '+round,count?'New marks can help us tell other pairs apart. Check the remaining pairs again.'
        :'No new marks appeared. Any pair still unmarked can merge.',[count+' new '+(count===1?'mark':'marks')]);
    }
    add('Which pairs can merge?',table.unmarkedPairs.length?'These pairs give the same answer for every word.':'Every pair can be told apart.',
      table.unmarkedPairs.map(p=>p.map(source).join(' + ')));
  }

  if (!pairs || machine.id==='ex-35') {
    phase='Group states';
    add(pairs?'Check again using groups':'Separate the final states',
      'Put the double circles together and the other circles together. Stopping at a double circle means the word passes.',
      rounds[0]!.classes.map(group));
    for (const [i,round] of rounds.entries()) {
      phase='Group check · round '+(i+1);
      const next=rounds[i+1];
      const membership=new Map(round.classes.flatMap((block,k)=>block.map(s=>[s,k+1] as const)));
      add('Number the current groups','For each input, check which group each arrow reaches. Use these same group numbers until this round ends.',
        round.classes.map((g,k)=>'G'+(k+1)+' = '+group(g)));
      groupsForCheck=round.classes;
      for (const block of round.classes) {
        if (block.length===1) {
          add('Keep '+source(block[0]!)+' on its own','There is only one state in this group, so there is nothing to split.');
          continue;
        }
        const signatures=block.map(()=>[] as string[]);
        for (const symbol of alphabet) {
          const f=focus(block,symbol);
          const dest=f.to.map(s=>'G'+membership.get(s));
          dest.forEach((g,j)=>signatures[j]!.push(g));
          add('From '+group(block)+', read '+symbol,
            new Set(dest).size===1?'All these arrows reach '+dest[0]+'. This input alone cannot tell them apart.'
              :'These arrows reach different groups. States that reach different groups on this input must split.',
            moves(f).map((m,j)=>m+' in '+dest[j]),f);
        }
        const parts=next?.splits.find(split=>split.originalGroup.includes(block[0]!))?.resultingSubgroups ?? [block];
        add(parts.length>1?'Split into '+parts.map(group).join(' and '):'Keep '+group(block)+' together',
          'Read each row in input order ('+alphabet.join(', ')+'). Keep states together only when their entire rows match.',
          block.map((s,j)=>source(s)+' → '+signatures[j]!.join(', ')));
      }
      groupsForCheck=undefined;
      add(next?'Use the new groups':'The groups are stable',next?'Check again. A split can change where the other arrows lead.'
        :'No group split this time. Each group can now become one state.',(next??round).classes.map(group));
    }
  }

  const groups=rounds[rounds.length-1]!.classes;
  phase='Merge states';
  const reduced:Automaton={...minimalDfa,transitions:[]};
  const ordered=[...groups].sort((a,b)=>Number(b.includes(start))-Number(a.includes(start)));
  const made:string[]=[];
  for (const block of ordered) {
    const name=stateMapping[block[0]!]!;
    made.push(name);
    const final=minimalDfa.finals.includes(name);
    add(block.length>1?'Merge '+group(block):'Keep '+output(name),
      (block.includes(start)?'This group contains the start, so the start arrow points here. ':'')+
      (final?'The states in this group accept, so draw a double circle.':'This group does not accept, so draw a single circle.'),
      [group(block)+' → '+output(name)],undefined,{...reduced,states:[...made],finals:reduced.finals.filter(s=>made.includes(s))});
  }
  phase='New transitions';
  const drawn:Automaton['transitions']=[];
  for (const block of ordered) for (const symbol of alphabet) {
    const from=stateMapping[block[0]!]!;
    const originals=focus(block,symbol);
    const to=stateMapping[originals.to[0]!]!;
    drawn.push({from,symbol,to:[to]});
    add(output(from)+' on '+symbol+' → '+output(to),
      (block.length>1?'All the old arrows point into ':'The old arrow points into ')+output(to)+'. '+
      (from===to?'Draw a loop.':'Draw one arrow from '+output(from)+' to '+output(to)+'.'),
      moves(originals),{from:[from],symbol,to:[to]},{...reduced,transitions:[...drawn]});
  }
  phase='Result';
  add('The smallest DFA is ready','We started with '+machine.states.length+' states and ended with '+minimalDfa.states.length+
    '. Each state now has one arrow per input. Try a word below.',ordered.map(g=>group(g)+' → '+output(stateMapping[g[0]!]!)),undefined,minimalDfa);
  return frames;
}
