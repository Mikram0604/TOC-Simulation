import { expect, it } from 'vitest';
import { nfaLayout } from './components/nfaLayout';
import { questions } from './data/questions';

const { notes, pyqs } = questions('nfa');
const exercises = [...notes, ...pyqs];

it('limits alternate arrangements to long NFA questions', () => {
  const long = exercises.filter(q=>nfaLayout(q.machine,q.id,true));
  expect(long.map(q=>q.id)).toEqual([
    'nfa-abcabb','nfa-abbaa-baba','nfa-both','nfa-even-aba','nfa-three-blocks','finite',
  ]);
  for (const q of exercises.filter(q=>q.machine.states.length<7)) {
    expect(nfaLayout(q.machine,q.id,false)).toBeNull();
  }
  for (const topic of ['epsilon','nfa-to-dfa','dfa','minimize'] as const) {
    const lists=questions(topic);
    for (const q of [...lists.notes,...lists.pyqs]) expect(nfaLayout(q.machine,q.id,true)).toBeNull();
  }
});

for (const vertical of [true,false]) {
  it('keeps the long NFA diagrams legible on '+(vertical?'phones':'desktops'),()=>{
    for (const q of exercises.filter(q=>q.machine.states.length>=7)) {
      const plan=nfaLayout(q.machine,q.id,vertical);
      if (!vertical && q.id==='nfa-abcabb') {
        expect(plan).toBeNull(); // one straight chain fits on the desktop
        continue;
      }
      const {positions,width,height,route,r}=plan!;
      const nodes=[...positions.values()];
      expect(nodes.map(n=>n.id).sort()).toEqual([...q.machine.states].sort());
      expect(new Set(nodes.map(n=>n.y)).size).toBeGreaterThan(1);
      const edges=new Map<string,{x:number;y:number;half:number}>();
      for (const p of nodes) {
        const outgoing=q.machine.transitions.filter(t=>t.from===p.id);
        const destinations=new Set(outgoing.flatMap(t=>t.to));
        for (const target of destinations) {
          const key=q.id+' '+p.id+' → '+target;
          const {d,labelX:x,labelY:y}=route(p.id,target);
          const symbols=outgoing.filter(t=>t.to.includes(target)).map(t=>t.symbol).join(vertical?',':', ');
          const half=vertical ? Math.max(11.5,4.8*symbols.length+4.5) : Math.max(12,4.25*symbols.length+7);
          expect(d,key).not.toMatch(/NaN|Infinity|undefined/);
          expect(Math.min(x-half,width-x-half,y-10,height-y-10),key).toBeGreaterThanOrEqual(0);
          for(const n of nodes) {
            const dist=Math.hypot(Math.max(0,Math.abs(n.x-x)-half), Math.max(0,Math.abs(n.y-y)-10));
            expect(dist,key+' near '+n.id).toBeGreaterThan(r);
          }
          for (const [other,l] of edges) {
            expect(Math.abs(x-l.x)>=half+l.half || Math.abs(y-l.y)>=20,key+' near '+other).toBe(true);
          }
          edges.set(key,{x,y,half});
        }
      }
    }
  });
}
