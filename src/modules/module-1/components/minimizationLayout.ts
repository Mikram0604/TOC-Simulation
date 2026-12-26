import type { Automaton } from '../automaton';
import { conversionLayout } from './conversionLayout';

type Point = {x:number; y:number};
type Pattern = {
  slots: [number, number][];
  loops?: Record<number, 'right'|'down'|'up'|'left'>;
  // Signed distance to the curve's control point. Keys are source and target indices.
  curves?: Record<string,number>;
  uprightLoops?: boolean;
  // Put symbols near the source when two diagonal edges cross.
  early?: string[];
  late?: string[];
};

// Identify a diagram by its destinations in discovery order. A pattern works
// for both the notes and the PYQs, even when their state names differ.
const patterns:Record<string,Pattern> = {
  // 33. States 2 and 4 connect the same four neighbours.
  '12/34/45/12/44/12': {
    slots:[[0,1],[1.5,0],[1.5,2],[1,1],[3,1],[2,1]], loops:{4:'right'},
    curves:{'13':6,'31':53,'25':6,'52':53},
  },
  '12/03/30/33': {slots:[[0,.78],[1,0],[1,1.56],[2,.78]], loops:{3:'right'}},
  // 34. Keep each pair of opposite arrows on its own side of a square.
  '12/34/40/15/51/43': {slots:[[0,0],[1,0],[0,1],[2,0],[1,1],[2,1]]},
  '12/03/30/21': {slots:[[0,0],[1.12,0],[0,1.12],[1.12,1.12]]},
  // 35. Two branches converge at the absorbing state.
  '12/34/43/55/55/55': {
    slots:[[0,.6],[1,0],[1,1.2],[2,0],[2,1.2],[3,.6]], loops:{5:'right'}, early:['14','23'],
  },
  '11/22/33/33': {slots:[[0,0],[1,0],[2,0],[3,0]],loops:{3:'right'}},
  // Five-state exam question and its three-state result.
  '12/34/34/14/44': {slots:[[0,1],[1.2,0],[1.2,2],[1.2,1],[2.4,1]],loops:{4:'right'},curves:{'13':-30,'31':-30}},
  '11/12/22': {slots:[[0,0],[1,0],[2,0]],loops:{1:'up',2:'right'}},
  // Eight-state exam question. The unreachable state has already been removed.
  '12/34/43/35/04/62/34': {
    slots:[[0,0],[1,0],[1,1],[2,1],[0,1],[2,2],[1,2]],
    loops:{3:'up',4:'down'},early:['02','14','63','52'],
  },
  '12/34/43/30/04': {
    slots:[[.75,.73],[1.5,0],[0,1.46],[0,0],[1.5,1.46]],loops:{3:'up',4:'down'},uprightLoops:true,
  },
  // Nine states. Long return arrows go around the perimeter of the grid.
  '12/34/45/67/81/02/27/53/71': {
    slots:[[0,0],[1,0],[0,1],[2,1],[1,1],[0,2],[1,2],[2,2],[2,0]],
    curves:{'50':-139,'87':-139,'75':-108,'14':-4,'41':-54},late:['13','48'],
  },
  '11/22/01': {slots:[[0,.5],[1,0],[1,1]]},
};

const vectors = {right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]} as const;
const xy=(p:Point)=>p.x+' '+p.y;
function towards(a:Point,b:Point,d:number) {
  const scale=d/Math.hypot(b.x-a.x,b.y-a.y);
  return {x:a.x+(b.x-a.x)*scale,y:a.y+(b.y-a.y)*scale};
}

export function minimizationLayout(machine: Automaton, narrow:boolean) {
  const seen=new Set([machine.start]);
  const targets=new Map<string,string[]>();
  for (const id of seen) {
    const row=machine.transitions.filter(t=>t.from===id).flatMap(t=>t.to);
    targets.set(id,row);
    for (const to of row) seen.add(to);
  }
  const ids=[...seen];
  const shape=ids.length>9 || machine.alphabet.length!==2 ? '' : ids.map(id=>targets.get(id)!.map(to=>ids.indexOf(to)).join('')).join('/');
  const pattern=patterns[shape];
  if (!pattern || ids.length!==machine.states.length) return conversionLayout(machine,narrow);

  const {slots,loops,curves,early,late,uprightLoops}=pattern;
  const r=Math.max(narrow ? 25 : 28,Math.max(...ids.map(s=>s.length))*3.7+9);
  const dx=2*r+(narrow ? 61 : 92), dy=2*r+(narrow ? 51 : 68);
  const orient=(x:number,y:number)=>narrow ? {x:y,y:x} : {x,y};
  const points=slots.map(([x,y])=>orient(x*dx,y*dy));
  const raw=new Map(ids.map((id,i)=>[id,points[i]!]));

  function path(from:string,to:string,positions:Map<string,Point>) {
    const a=positions.get(from)!,b=positions.get(to)!;
    const i=ids.indexOf(from),j=ids.indexOf(to);
    if (i===j) {
      const [vx,vy]=vectors[loops?.[i] ?? 'up'];
      const v=uprightLoops ? {x:vx,y:vy} : orient(vx,vy);
      const local=(d:number,w=0)=>({x:a.x+v.x*d-v.y*w,y:a.y+v.y*d+v.x*w});
      const side=Math.sqrt(r*r-13*13);
      const label=local(r+(v.x ? 53 : 45));
      return {d:'M '+xy(local(side,-13))+' C '+xy(local(r+51,-36))+' '+xy(local(r+51,36))+' '+xy(local(side,13)),
        labelX:label.x,labelY:label.y};
    }
    const key=String(i)+j;
    const bend=(curves?.[key] ?? (targets.get(to)!.includes(from) ? -39 : 0))*(narrow ? -1 : 1);
    const len=Math.hypot(b.x-a.x,b.y-a.y);
    const c={x:(a.x+b.x)/2-(b.y-a.y)*bend/len,y:(a.y+b.y)/2+(b.x-a.x)*bend/len};
    const start=towards(a,c,r+1),end=towards(b,c,r+3);
    const t=early?.includes(key) ? .24 : late?.includes(key) ? .76 : .5;
    const u=1-t;
    return {
      d:'M '+xy(start)+(bend ? ' Q '+xy(c)+' ' : ' L ')+xy(end),
      labelX:u*u*start.x+2*t*u*c.x+t*t*end.x,
      labelY:u*u*start.y+2*t*u*c.y+t*t*end.y,
    };
  }

  // Account for the entry arrow, return arcs and loop labels before fitting the SVG.
  const xs=[points[0]!.x-r-40],ys:number[]=[];
  for (const {x,y} of points) {xs.push(x-r,x+r);ys.push(y-r,y+r);}
  for (const [from,row] of targets) for (const to of new Set(row)) {
    const {labelX:x,labelY:y}=path(from,to,raw);
    const half=row[0]===row[1] ? 25 : 13;
    xs.push(x-half,x+half);ys.push(y-11,y+11);
  }
  const left=Math.min(...xs)-8,top=Math.min(...ys)-8;
  const positions=new Map(ids.map((id,i)=>[id,{id,x:points[i]!.x-left,y:points[i]!.y-top}]));
  return {positions,r,fit:true,width:Math.max(...xs)-left+8,height:Math.max(...ys)-top+8,
    route:(from:string,to:string)=>path(from,to,positions)};
}
