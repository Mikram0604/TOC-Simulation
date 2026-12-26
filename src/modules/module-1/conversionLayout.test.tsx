import { expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { questions } from './data/questions';
import { construction } from './engine/lesson';
import { conversionLayout } from './components/conversionLayout';
import { AutomatonDiagram } from './components/AutomatonDiagram';

const { notes, pyqs } = questions('nfa-to-dfa');
for (const narrow of [false, true]) {
  it('keeps conversion states and labels apart on ' + (narrow ? 'phones' : 'desktops'), () => {
    for (const q of [...notes, ...pyqs]) {
      const result = construction(q.machine).at(-1)!.diagram!;
      const {positions, width, height, route, r, fit} = conversionLayout(result, narrow);
      expect(fit, q.id).toBe(true);
      const nodes = [...positions.values()];
      const labels = new Map<string, {x: number; y: number; half: number}>();
      for (const p of nodes) {
        for (const other of nodes) {
          if (p === other) continue;
          expect(Math.hypot(p.x-other.x,p.y-other.y),q.id).toBeGreaterThan(2*r+24);
        }
        const outgoing = result.transitions.filter(t=>t.from===p.id);
        for (const t of outgoing) {
          const to = t.to[0]!;
          const { d, labelX:x, labelY:y } = route(t.from,to);
          expect(d).not.toMatch(/undefined|NaN|Infinity/);
          const text = outgoing.filter(edge=>edge.to[0]===to).map(edge=>edge.symbol).join(narrow ? ',' : ', ');
          const half = narrow ? Math.max(11.5,text.length*4.8+4.5) : Math.max(12,text.length*4.25+7);
          const key = JSON.stringify([t.from,to]);
          expect(Math.min(x-half,width-x-half,y-10,height-y-10),q.id+key).toBeGreaterThanOrEqual(0);
          for(const node of nodes) {
            const distance = Math.hypot(Math.max(0,Math.abs(node.x-x)-half), Math.max(0,Math.abs(node.y-y)-10));
            expect(distance,q.id+key).toBeGreaterThan(r);
          }
          for(const [id,l] of labels) {
            if (id !== key) expect(Math.abs(x-l.x) >= half+l.half || Math.abs(y-l.y)>=20,q.id+key+id).toBe(true);
          }
          labels.set(key,{x,y,half});
        }
      }
    }
  });
}

it('reserves each circle’s final location while revealing only the current step',()=>{
  for (const q of notes) {
    const frames=construction(q.machine).filter(f=>f.diagram);
    const result=frames.at(-1)!.diagram!;
    const {positions}=conversionLayout(result,false);
    expect(new Set([...positions.values()].map(p=>p.y)).size).toBeGreaterThan(1);
    for(const frame of frames) {
      const svg=renderToStaticMarkup(<AutomatonDiagram automaton={frame.diagram!} conversionFor={result} showFullMachine/>);
      const drawn=[...svg.matchAll(/data-state="([^"]+)"[^>]*><circle cx="([^"]+)" cy="([^"]+)"/g)];
      expect(drawn.map(m=>m[1])).toEqual(frame.diagram!.states);
      for (const [,id,x,y] of drawn) expect(positions.get(id!)).toMatchObject({x:Number(x),y:Number(y)});
    }
  }
});
