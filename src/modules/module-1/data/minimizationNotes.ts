import type { Frame } from '../engine/minimizationSteps';

// Use the original IDs when comparing a step with the handwritten work.
export function minimizationNote(id:string, frame:Frame) {
  const {phase,focus,pair}=frame;
  if(id==='ex-33'){
    if(!phase) return 'Equivalent states give the same answer for every possible remaining input. Start by separating the final states {2, 4} from {1, 3, 5, 6}.';
    if(phase==='Group check · round 1' && focus?.from.includes('6') && focus.symbol==='b')
      return 'States 1, 3 and 5 reach a final state on both a and b. State 6 loops to itself on both letters, so it needs its own group.';
    if(phase==='Group check · round 2' && focus?.from.includes('2') && focus.symbol==='b')
      return 'Why check again? From 2, a leads to 3 and b leads to 6. From 4, a leads to 6 and b leads to 5. Now that 6 is separate, these rows differ.';
    if(phase==='Result') return 'Six states become four. Merge {1, 3, 5}. Keep 2 and 4 as separate final states. State 6 is a trap because both arrows lead back to 6.';
  }
  if(id==='ex-34'){
    if(!phase) return 'Compare the destination groups for a and b in that order. Two arrows can end at different circles and still reach the same group.';
    if(phase==='Group check · round 1' && focus?.from.includes('q2') && focus.symbol==='b')
      return 'Read each row as (a, b). q2 reaches (final, non-final), q5 reaches (non-final, non-final), and q4 and q6 both reach (non-final, final). That gives three groups.';
    if(phase==='Group check · round 2' && focus?.symbol==='b'){
      if(focus.from.includes('q1')) return 'q1 and q3 both go to q2 on a. On b they reach q4 and q6, which are still together. No split is needed.';
      if(focus.from.includes('q4')) return 'q4 and q6 both go to q5 on a. On b they reach q1 and q3, which belong to the same final group.';
    }
    if(phase==='Result') return 'Six states become four. Merge {q1, q3} and {q4, q6}. Keep q2 and q5 separate. The group containing q1 is both the start and a final state.';
  }
  if(id==='ex-35'){
    if(!phase) return 'Table filling uses one cell per pair. Mark × when exactly one state is final. For every remaining pair, compare 0 with 0, then 1 with 1.';
    if(phase==='Table filling'){
      if(pair && focus?.symbol==='1'){
        if(pair.includes('q1') && pair.includes('q2')) return 'On 0 the destinations are q3 and q4. On 1 they swap places. Both checks use the same cell because the order of a pair does not matter.';
        if(pair.includes('q3') && pair.includes('q4')) return 'Both inputs take both states to q5. No remaining word can tell q3 and q4 apart.';
        if(pair.includes('q0')) return 'Try 00. From q0 you end at q3, which rejects. From q3 or q4 you end at q5, which accepts. This is why the pair must be marked.';
        if(pair.includes('q5')) return 'A single 0 tells the states apart. q5 stays final, while q1 and q2 move to non-final states.';
      }
      if(frame.heading==='Which pairs can merge?') return 'After a full round with no new marks, the blank cells in the notes become = here. The equivalent pairs are {q1, q2} and {q3, q4}.';
    }
    if(phase==='Result') return 'Six states become four. Both methods give {q0}, {q1, q2}, {q3, q4} and {q5}. The groups containing q1, q2 or q5 accept.';
  }
}
