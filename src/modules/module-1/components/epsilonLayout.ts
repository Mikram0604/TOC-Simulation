import {EPSILON,type Automaton} from '../automaton';

type Point={id:string;x:number;y:number};

// Only the ε-NFA lessons opt in. Follow the actual outgoing edges rather
// than splitting the state list in half (the paths can be unequal).
export function epsilonLayout(machine:Automaton,compact:boolean) {
  if(machine.kind!=='ENFA')return null;
  const roots=machine.transitions.filter(t=>t.from===machine.start&&t.symbol===EPSILON).flatMap(t=>t.to);
  if(roots.length<2||roots.length>3)return null;
  const r=compact?22:26;
  const pitch=compact?88:119;
  const gap=roots.length===2?78:136;
  const centre=gap*(roots.length-1)/2+90;
  const start:Point={id:machine.start,x:r+49,y:centre};
  const positions=new Map([[start.id,start]]);
  const edges=new Map(machine.states.map(s=>[s,new Set(machine.transitions.filter(t=>t.from===s).flatMap(t=>t.to))]));
  for(const [i,root] of roots.entries()){
    const y=centre+gap*(i-(roots.length-1)/2);
    let x=start.x+(compact?102:137);
    let id:string|undefined=root;
    while(id!==undefined){
      if(positions.has(id))return null;
      positions.set(id,{id,x,y});
      const next:string[]=[...(edges.get(id)??[])].filter(to=>!positions.has(to));
      if(next.length>1)return null;
      id=next[0];
      x+=pitch;
    }
  }
  if(machine.states.some(s=>!positions.has(s)))return null;
  const width=Math.max(...Array.from(positions.values(),p=>p.x))+r+14;

  function route(from:string,to:string) {
    const a=positions.get(from)!,b=positions.get(to)!;
    if(from===to){
      // Loops sit outside the path and leave the horizontal arrows clear.
      const side=a.y>centre?1:-1;
      const y=a.y+side*Math.sqrt(r*r-12*12),far=a.y+side*(r+50);
      return {d:`M ${a.x-12} ${y} C ${a.x-36} ${far}, ${a.x+36} ${far}, ${a.x+12} ${y}`,
        labelX:a.x,labelY:a.y+side*(r+46)};
    }
    if(edges.get(to)?.has(from)){
      // A pair of opposite arrows needs a separate label on each side.
      const sign=Math.sign(b.x-a.x);
      const sx=a.x+sign*r*.8,ex=b.x-sign*(r+3)*.8;
      const y=a.y-sign*r*.6;
      const mid=(sx+ex)/2;
      return {d:`M ${sx} ${y} Q ${mid} ${y-sign*39} ${ex} ${y}`,labelX:mid,labelY:y-sign*24};
    }
    const length=Math.hypot(b.x-a.x,b.y-a.y);
    const dx=(b.x-a.x)/length,dy=(b.y-a.y)/length;
    return {d:`M ${a.x+dx*r} ${a.y+dy*r} L ${b.x-dx*(r+3)} ${b.y-dy*(r+3)}`,
      labelX:(a.x+b.x)/2,labelY:(a.y+b.y)/2-(dy===0?15:0)};
  }
  return {positions,r,width,height:centre*2,route,fit:false};
}
