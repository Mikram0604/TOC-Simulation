import type { Automaton } from '../automaton';

type Point = {x:number; y:number};
type Side = 'up' | 'down' | 'left' | 'right';
const direction: Record<Side,Point> = {
  up:{x:0,y:-1}, down:{x:0,y:1}, left:{x:-1,y:0}, right:{x:1,y:0},
};
const along = (p:Point,v:Point,d:number) => ({x:p.x+d*v.x,y:p.y+d*v.y});
const normal = (v:Point) => ({x:-v.y,y:v.x});
const xy = (p:Point) => p.x+' '+p.y;
function unit(a:Point,b:Point) {
  const d=Math.hypot(b.x-a.x,b.y-a.y);
  return {x:(b.x-a.x)/d,y:(b.y-a.y)/d};
}

// Only these long NFA exercises have multiple rows or columns. Keep each
// path in the order in which the student reads its symbols.
const paths: Record<string,string[][]> = {
  'nfa-abbaa-baba': [['q0','q1','q2','q3','q4'],['q5','q6','q7','q8']],
  'nfa-both': [['q1','q2','q3','q4','q5','q6'],['q7','q8','q9','q10','q11','q12']],
  'nfa-even-aba': [['q1','q2','q3','q4'],['q5','q6']],
  'nfa-three-blocks': [['q0','q1','q2','q3','q4'],['q5','q6','q7','q8'],['q9','q10','q11','q12','q13','q14']],
};

export function nfaLayout(machine: Automaton, question: string, vertical: boolean) {
  if (machine.states.length<7 || machine.kind==='DFA') return null;
  const r=26;
  const points = new Map<string,Point>();
  const loops = new Map<string,Side>();
  const put = (id:string,depth:number,lane:number) =>
    points.set(id, vertical ? {x:lane,y:depth} : {x:depth,y:lane});
  const branches=paths[question];
  if (branches) {
    const spacing=vertical ? (branches.length===3 ? 125 : 166) : (question==='nfa-both' ? 194 : 143);
    put(machine.start,0,0);
    loops.set(machine.start,'up');
    branches.forEach((branch,i)=>{
      const lane=spacing*(i-(branches.length-1)/2);
      branch.forEach((state,j)=>{
        put(state,(vertical ? 103 : 145)+j*(vertical ? 91 : 123),lane);
        if (vertical) {
          // Keep the inside of the two overlapping-pattern paths free for shortcuts.
          const side = question==='nfa-both' && i===1 ? 'right' : 'left';
          loops.set(state,j===branch.length-1 ? 'down' : side);
        } else {
          const outside=lane>0 ? 'down' : 'up';
          const inside=lane>0 ? 'up' : 'down';
          loops.set(state,question==='nfa-both' && j===2 ? inside : outside);
        }
      });
    });
  } else if (question==='finite') {
    // The three words share a start and a final state. The upper path for
    // 0101 joins the shorter 101 path at b. The lower path reads 011.
    const step=vertical ? 98 : 133;
    const lane=vertical ? 111 : 115;
    put('s',0,0); put('a',step,-lane); put('b',2*step,0); put('c',3*step,0);
    put('d',step,lane); put('e',2.5*step,lane); put('f',4*step,0);
  } else if (question==='nfa-abcabb') {
    // A single chain needs wrapping only when there isn't room for the full row.
    if (!vertical) return null;
    machine.states.forEach((id,i)=>{
      const row=Math.floor(i/3);
      points.set(id,{x:(row%2 ? 2-i%3 : i%3)*110, y:row*108});
    });
    loops.set(machine.start,'up');
    loops.set('q6','down');
  } else return null;

  if (machine.states.some(id=>!points.has(id))) return null;
  const extent=[...points.values(),along(points.get(machine.start)!,direction.left,39)];
  for (const t of machine.transitions) {
    if (t.to.includes(t.from)) {
      const side=loops.get(t.from) ?? 'up';
      extent.push(along(points.get(t.from)!,direction[side],side==='left'||side==='right' ? 68 : 55));
    }
  }
  // The two curved arrows between q5 and q6 need clearance for both labels.
  if (question==='nfa-even-aba') {
    extent.push(along(points.get('q6')!,vertical ? direction.right : direction.down,32));
  }
  const margin=r+10;
  const left=Math.min(...extent.map(p=>p.x))-margin;
  const top=Math.min(...extent.map(p=>p.y))-margin;
  const width=Math.max(...extent.map(p=>p.x))+margin-left;
  const height=Math.max(...extent.map(p=>p.y))+margin-top;
  const positions=new Map([...points].map(([id,p])=>[id,{id,x:p.x-left,y:p.y-top}]));

  function route(from:string,to:string) {
    const a=positions.get(from)!, b=positions.get(to)!;
    if (from===to) {
      const side=loops.get(from) ?? 'up';
      const v=direction[side],n=normal(v);
      const near=along(a,v,23), far=along(a,v,76);
      const label=along(a,v,v.x ? 76 : 70);
      const d='M '+xy(along(near,n,-13))+' C '+xy(along(far,n,-34))+' '+xy(along(far,n,34))+' '+xy(along(near,n,13));
      return {d,labelX:label.x,labelY:label.y};
    }
    const v=unit(a,b), mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    const reverse=machine.transitions.some(t=>t.from===to && t.to.includes(from));
    const skip=question==='nfa-both' && ((from==='q2' && to==='q5') || (from==='q8' && to==='q11'));
    const bend=skip ? (from==='q2' ? -1 : 1)*(vertical ? 102 : 135) : reverse ? -44 : 0;
    const control=along(mid,normal(v),bend);
    const start=along(a,unit(a,control),r+1), end=along(b,unit(b,control),r+3);
    const label=bend ? {x:(start.x+2*control.x+end.x)/4,y:(start.y+2*control.y+end.y)/4} : along(mid,v,-4);
    return {d:'M '+xy(start)+(bend ? ' Q '+xy(control)+' ' : ' L ')+xy(end),labelX:label.x,labelY:label.y};
  }
  return {positions,width,height,r,route,fit:true};
}
