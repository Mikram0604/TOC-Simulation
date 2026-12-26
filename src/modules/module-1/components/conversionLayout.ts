import type { Automaton } from '../automaton';

type Point = { x: number; y: number };
type Slot = [number, number];
type Route = { d: string; labelX: number; labelY: number };

// Each row lists distinct neighbours in discovery order, without self-loops.
// The coordinates describe the graph, not the state names or input symbols.
// The same arrangement thus works for the notes, exam questions and presets.
const grids: Record<string, Slot[]> = {
  // Ex 28. Keep the two branches apart until they meet at q2.
  '12/34/5/4/5/6/': [[0,0],[1,0],[0,1],[2,0],[2,1],[1,1],[0,2]],
  // Ex 29. The accepting cycle is above the branch to the dead state.
  '12/3/4/15//1': [[0,1],[1,0],[1,2],[2,0],[2,2],[2,1]],
  // Ex 30. Two rows of triangles, with the return arrows inside each one.
  '1/23/34/05/6/46/57/5': [[0,0],[1,0],[2,0],[1,1],[3,0],[2,1],[3,1],[2.5,2]],
  // Ex 31 and the second-from-end preset.
  '1/23/01/2': [[0,.5],[1,0],[1,1],[2,.5]],
  '12/2/': [[0,0],[1,.5],[0,1]],
  '1/2/': [[0,0],[1,0],[2,0]],
  '1/2/01': [[0,0],[1,0],[.5,1]],
  '1/2/1': [[0,0],[1,0],[1,1]],
  '1/2/3/2': [[0,0],[1,0],[1,1],[2,1]],
  '12/23/3/': [[0,0],[1,0],[.5,1],[1.5,1]],
  '12/03//4/13': [[0,0],[1,0],[0,1],[2,0],[1.5,1]],
  '1/02/3/': [[0,0],[1,0],[1,1],[2,1]],
  '12/23//4/2': [[0,0],[1,0],[.5,1],[2,0],[1.5,1]],
};

const dot = (a: Point, b: Point) => a.x*b.x+a.y*b.y;
const delta = (a: Point, b: Point) => ({x:b.x-a.x, y:b.y-a.y});
function unit(v: Point) {
  const length = Math.hypot(v.x,v.y) || 1;
  return {x:v.x/length,y:v.y/length};
}
function move(p: Point, direction: Point, length: number) {
  return {x:p.x+direction.x*length,y:p.y+direction.y*length};
}
const perpendicular = (v: Point) => ({x:-v.y,y:v.x});
const coords = (p: Point) => p.x+' '+p.y;

export function conversionLayout(machine: Automaton, narrow: boolean) {
  const ids = [machine.start,...machine.states.filter(id=>id!==machine.start)];
  const index = new Map(ids.map((id,i)=>[id,i]));
  const next = ids.map(()=>new Set<number>());
  const loops = new Set<number>();
  for (const edge of machine.transitions) {
    const a = index.get(edge.from);
    if (a===undefined) continue;
    for (const target of edge.to) {
      const b=index.get(target);
      if (b===a) loops.add(a);
      else if (b!==undefined) next[a]!.add(b);
    }
  }
  const shape = ids.length<=9 ? next.map(row=>[...row].sort().join('')).join('/') : '';
  const mobileGrids: Record<string, Slot[]> = {
    '1/02/3/': [[0,0],[1,0],[1,1],[1,2.1]],
    '1/2/': [[0,0],[1,0],[1,1]],
  };
  const grid = (narrow && mobileGrids[shape]) || grids[shape];
  const r = Math.max(28,Math.min(54,Math.max(...ids.map(id=>id.length))*3.7+9));
  const pitch = r*2+(narrow ? 68 : 84);
  const cols = narrow ? 3 : Math.max(3, Math.ceil(Math.sqrt(ids.length*1.45)));
  const transpose = narrow && (shape==='12/3/4/15//1' || grid?.some(([x])=>x>2));
  const points = ids.map((_,i)=>{
    // Wrap an edited machine in alternating rows so consecutive states stay near.
    const row = Math.floor(i/cols);
    const [x,y] = grid?.[i] ?? [row%2 ? cols-1-i%cols : i%cols, row];
    return {x:(transpose ? y : x)*pitch, y:(transpose ? x : y)*pitch};
  });

  // Put loops on the emptiest side of each circle, away from incoming arrows.
  const directions = [{x:0,y:-1},{x:0,y:1},{x:1,y:0},{x:-1,y:0}];
  const loopDirections = new Map<number,Point>();
  for (const i of loops) {
    const p = points[i]!;
    const occupied = points.flatMap((q,j)=> next[i]!.has(j)||next[j]!.has(i) ? [unit(delta(p,q))] : []);
    if (i===0) occupied.push({x:-1,y:0});
    const score = (v:Point) => Math.max(-1,...occupied.map(t=>dot(t,v))) +
      (Math.abs(v.x)>0 ? (narrow ? 1.55 : .08) : 0) +
      (points.some((q,j)=>j!==i && dot(unit(delta(p,q)),v)>.94 && Math.hypot(q.x-p.x,q.y-p.y)<pitch*1.2) ? .45 : 0);
    loopDirections.set(i,[...directions].sort((a,b)=>score(a)-score(b))[0]!);
  }
  const margin = r+10;
  const bounds = points.flatMap((p,i)=>{
    const v=loopDirections.get(i);
    const symbols=machine.transitions.filter(t=>t.from===ids[i] && t.to.includes(t.from)).map(t=>t.symbol).join(', ');
    return v ? [p,move(p,v,56+Math.abs(v.x)*(9+symbols.length*4.25))] : [p];
  });
  const left=Math.min(-38,...bounds.map(p=>p.x))-margin;
  const top=Math.min(...bounds.map(p=>p.y))-margin;
  const width=Math.max(...bounds.map(p=>p.x))+margin-left;
  const height=Math.max(...bounds.map(p=>p.y))+margin-top;
  const positions = new Map(ids.map((id,i)=>[id,{id,x:points[i]!.x-left,y:points[i]!.y-top}]));

  function route(from:string,to:string):Route {
    const a=positions.get(from)!, b=positions.get(to)!;
    const i=index.get(from)!, j=index.get(to)!;
    if (i===j) {
      const v=loopDirections.get(i)!, n=perpendicular(v);
      const near=move(a,v,Math.sqrt(r*r-13*13)), far=move(a,v,r+51);
      const label=move(a,v,r+45+Math.abs(v.x)*9);
      return {
        d:'M '+coords(move(near,n,-13))+' C '+coords(move(far,n,-36))+' '+coords(move(far,n,36))+' '+coords(move(near,n,13)),
        labelX:label.x,labelY:label.y,
      };
    }
    const v=unit(delta(a,b)), n=perpendicular(v);
    const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    // Two directions get separate curves. On custom grids, bypass intermediate nodes.
    let bend=next[j]!.has(i) ? -23 : 0;
    if (!grid) {
      for (const p of positions.values()) {
        if (p===a || p===b) continue;
        const offset=dot(delta(a,p),n);
        if (dot(delta(a,p),v)>0 && dot(delta(b,p),v)<0 && Math.abs(offset)<r+12) {
          bend=(offset>0 ? -1 : 1)*(r+30);
          break;
        }
      }
    }
    const control=move(mid,n,bend*1.65);
    const start=move(a,unit(delta(a,control)),r+1);
    const end=move(b,unit(delta(b,control)),r+3);
    const label = bend ? {x:(start.x+2*control.x+end.x)/4,y:(start.y+2*control.y+end.y)/4} : move(mid,v,-4);
    return {
      d:'M '+coords(start)+(bend ? ' Q '+coords(control)+' ' : ' L ')+coords(end),
      labelX:label.x,labelY:label.y,
    };
  }
  return {positions,width,height,r,route,fit:!!grid || width<420};
}
