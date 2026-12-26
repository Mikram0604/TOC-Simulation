import {finalNames} from '../finalNames';
import { minimizationSteps, type Frame } from './minimizationSteps';
import type { Automaton } from '../automaton';
import { computeEpsilonClosure, getTransitionTargets, subsetConstruction } from './index';

const group = (s:string[]) => s.length ? '{' + s.join(', ') + '}' : '∅';

export function construction(machine:Automaton, pairs=false, closureOnly=false, simplify=false) {
  const source = simplify ? finalNames(machine).name : (s:string)=>s;
  const frames:Frame[] = [];
  function add(heading:string, message:string, items:string[]=[], diagram?:Automaton) {
    frames.push({heading,message,items,diagram});
  }
  if (machine.kind !== 'NFA') {
    add('Start at ' + source(machine.start), machine.kind === 'DFA'
      ? 'Press Next to check which states are reachable.'
      : 'Press Next to find the states reachable by free ε arrows.');
  }
  if (machine.kind !== 'DFA') {
    if (machine.kind === 'ENFA') {
      const seen:string[]=[];
      for (const state of machine.states) {
        const reach = computeEpsilonClosure(machine,[state]).closure;
        seen.push(source(state)+' → '+group(reach.map(source)));
        const others = reach.filter(x=>x!==state);
        add('Free moves from '+source(state), 'Count '+source(state)+' itself. '+(others.length
          ? 'Following ε arrows also reaches '+others.map(source).join(', ')+' without reading a letter.'
          : 'There is no ε arrow to another state.'),[...seen]);
      }
      if (closureOnly) return frames;
    }
    const result = subsetConstruction(machine,{includeDeadState:true});
    const {dfa,rows} = result;
    const output = simplify ? finalNames(dfa).name : (s:string)=>s;
    const discovered = new Set([result.startName]);
    const edges:Automaton['transitions']=[];
    const snapshot = ():Automaton => ({...dfa,states:[...discovered], finals:dfa.finals.filter(f=>discovered.has(f)),transitions:[...edges]});
    const start = rows[0]!;
    add('Start with '+group(start.states),
      (result.hasEpsilon ? 'These states are reachable from '+machine.start+' without reading a symbol. ' :
        'The NFA starts at '+machine.start+', so the first DFA state contains only '+machine.start+'. ')+
      (start.isFinal ? 'It contains a final state, so use a double circle. ' : '')+
      'Press Next to find its arrow for '+machine.alphabet[0]+'.',[],snapshot());
    for (const row of rows) for (const symbol of machine.alphabet) {
      const cell=row.transitions[symbol]!;
      const name=cell.targetName;
      const fresh=!discovered.has(name);
      discovered.add(name);
      edges.push({from:row.subsetName,symbol,to:[name]});
      const moves=row.states.map(s=>s+' → '+group(getTransitionTargets(machine,s,symbol)));
      const message=cell.moveStates.length
        ? 'Together the arrows reach '+group(cell.moveStates)+'. '+(result.hasEpsilon?'Including free ε moves gives '+group(cell.closureStates)+'. ':'')
        : row.states.length ? 'No arrow matches. The empty set ∅ is a dead state. '
        : 'Once in ∅, every symbol keeps you there. ';
      add('From '+group(row.states)+', read '+symbol,message+(fresh?'Draw a new circle for ':'Reuse the circle for ')+output(name)+'. '+
        (dfa.finals.includes(name)?'It contains a final state, so draw a double circle.':''),moves,snapshot());
      frames[frames.length-1]!.focus={from:[row.subsetName],symbol,to:[name]};
    }
    add('The DFA is complete','Each circle now has exactly one arrow for each input symbol. Try a word below to check the result.',rows.map(r=>output(r.subsetName)+' = '+group(r.states)),dfa);
    return frames;
  }

  return [...frames, ...minimizationSteps(machine,pairs,simplify)];
}
