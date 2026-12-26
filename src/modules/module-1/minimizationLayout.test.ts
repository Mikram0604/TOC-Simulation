import { expect, it } from 'vitest';
import { questions } from './data/questions';
import { construction } from './engine/lesson';
import { minimizationLayout } from './components/minimizationLayout';

const { notes, pyqs } = questions('minimize');
for (const narrow of [false,true]) {
  it('separates minimization states, arrows and labels on '+(narrow?'phones':'desktops'),()=>{
    for (const q of [...notes,...pyqs]) {
      const frames=construction(q.machine,q.pairs);
      const original=frames.filter(f=>f.phase==='Reachable states').at(-1)!.diagram!;
      for (const graph of [original,frames.at(-1)!.diagram!]) {
        const {positions,r,width,height,route,fit}=minimizationLayout(graph,narrow);
        expect(fit).toBe(true);
        expect(positions.size).toBe(graph.states.length);
        const labels:{x:number;y:number;half:number}[]=[];
        for (const node of positions.values()) {
          for (const other of positions.values()) if(node!==other)
            expect(Math.hypot(node.x-other.x,node.y-other.y)).toBeGreaterThan(2*r+25);
          const outgoing=graph.transitions.filter(t=>t.from===node.id);
          for (const to of new Set(outgoing.flatMap(t=>t.to))) {
            const name=q.id+' '+node.id+' → '+to;
            const {d,labelX:x,labelY:y}=route(node.id,to);
            expect(d,name).not.toMatch(/undefined|NaN|Infinity/);
            const half=outgoing.filter(t=>t.to.includes(to)).length>1 ? (narrow?19:24) : 12;
            expect(Math.min(x-half,width-x-half,y-10,height-y-10),name).toBeGreaterThan(0);
            for (const p of positions.values()) {
              const dist=Math.hypot(Math.max(0,Math.abs(x-p.x)-half),Math.max(0,Math.abs(y-p.y)-10));
              expect(dist,name).toBeGreaterThan(r+1);
            }
            for (const label of labels)
              expect(Math.abs(label.x-x)>label.half+half || Math.abs(label.y-y)>20,name).toBe(true);
            labels.push({x,y,half});
          }
        }
      }
    }
  });
}
