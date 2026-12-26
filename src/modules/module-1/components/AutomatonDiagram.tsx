import type {Names} from '../finalNames';
import {epsilonLayout} from './epsilonLayout';
import {groupColor,stateMeaning,type Study} from './study';
import { minimizationLayout } from './minimizationLayout';
import { nfaLayout } from './nfaLayout';
import { conversionLayout } from './conversionLayout';
import type { Focus } from '../engine/minimizationSteps';
import { useCallback, useId, useMemo, useEffect, useRef, useState } from 'react';
import { EPSILON, type Automaton, type SimulationStep } from '../automaton';

export interface AutomatonDiagramProps {
  automaton: Automaton;
  steps?: SimulationStep[];
  currentStepIndex?: number;
  showFullMachine?: boolean;
  caption?: string;
  initialOnly?: boolean;
  focus?: Focus;
  skipsBelow?: boolean;
  /** Use the finished conversion to reserve stable positions during construction. */
  conversionFor?: Automaton;
  minimizingFor?: Automaton;
  names?: Names;
  study?: Study;
  motionStep?: number;
  epsilonRows?: boolean;
  longNfa?: string;
}

interface NodePos {
  id: string;
  x: number;
  y: number;
}

interface MergedEdge {
  key: string;
  from: string;
  to: string;
  labels: string[];
}

// Keep the start at the left. Longer jumps use taller arcs, never a second row.
function rowLayout(machine: Automaton, visible: Set<string>, edges: MergedEdge[], radius: number, skipsBelow: boolean) {
  const order = [machine.start, ...machine.states.filter(s=>s!==machine.start)].filter(s=>visible.has(s));
  const indices = new Map(order.map((s,i)=>[s,i]));
  const spacing = radius*2+72;
  const width = Math.max(320, 2*radius+126+spacing*(order.length-1));
  const arc = (span:number) => span===1 ? 0 : span===0 ? -(radius+46)
    : span>1 ? (skipsBelow ? 1 : -1)*(radius+78+22*(span-2)) : radius+28+21*(-span-1);
  let top = Math.max(98,radius+24), bottom=top;
  for(const edge of edges) {
    const offset=arc(indices.get(edge.to)!-indices.get(edge.from)!);
    top=Math.max(top,30-offset);
    bottom=Math.max(bottom,30+offset);
  }
  const positions=new Map<string,NodePos>();
  order.forEach((id,i)=>positions.set(id,{id,x:order.length===1?width/2:radius+89+i*spacing,y:top}));
  return {width,height:top+bottom,positions,arc,spacing};
}

function buildMergedEdges(automaton: Automaton): MergedEdge[] {
  const map = new Map<string, MergedEdge>();
  for (const t of automaton.transitions) {
    for (const dest of t.to) {
      const key = `${t.from}\u0000${dest}`;
      const existing = map.get(key);
      if (existing) {
        if (!existing.labels.includes(t.symbol)) {
          existing.labels.push(t.symbol);
        }
      } else {
        map.set(key, {
          key,
          from: t.from,
          to: dest,
          labels: [t.symbol],
        });
      }
    }
  }
  return Array.from(map.values());
}

export function AutomatonDiagram({
  automaton,
  steps = [],
  currentStepIndex = 0,
  showFullMachine = false,
  caption,
  initialOnly = false,
  focus,
  skipsBelow = false,
  conversionFor,
  minimizingFor,
  names,
  study,
  motionStep=currentStepIndex,
  epsilonRows,
  longNfa,
}: AutomatonDiagramProps) {
  const label = (id:string) => names?.name(id) ?? id;
  const mergedEdges = useMemo(() => buildMergedEdges(automaton), [automaton]);
  const marker = useId().replaceAll(":","");
  const currentStep = steps[currentStepIndex];
  const [selection,select]=useState<{id:string;step:number;machine:Automaton}>();
  const inspected=selection?.machine===automaton && selection.step===currentStepIndex ? selection.id : undefined;
  function inspect(id:string){
    study?.pause?.();
    select(inspected===id?undefined:{id,step:currentStepIndex,machine:automaton});
  }

  // Determine revealed states & edges up to currentStepIndex for Growing Diagram mode
  const {
    labelsSeen,
    revealedStates,
    revealedEdges,
    activeStates,
    destinationStates,
    activeEdgeKeys,
    newlyRevealedEdges,
    newlyRevealedStates,
  } = useMemo(() => {
    const labelsSeen=new Map<string,Set<string>>();
    const record = (key:string,symbol:string) => {
      const labels = labelsSeen.get(key) ?? new Set<string>();
      labels.add(symbol);
      labelsSeen.set(key,labels);
    };
    const revStates = new Set<string>();
    const revEdges = new Set<string>();
    const newStates = new Set<string>();
    const newEdges = new Set<string>();

    if (initialOnly) {
      revStates.add(automaton.start);
    } else if (showFullMachine || steps.length === 0) {
      for (const s of automaton.states) revStates.add(s);
      for (const e of mergedEdges) revEdges.add(e.key);
    } else {
      if (automaton.start) revStates.add(automaton.start);
      const limit = Math.min(currentStepIndex, steps.length - 1);
      for (let i = 0; i <= limit; i++) {
        const st = steps[i];
        if (!st) continue;
        const isCurrent = i === limit;

        for (const s of st.currentStates) {
          if (!revStates.has(s) && isCurrent) newStates.add(s);
          revStates.add(s);
        }
        for (const s of st.movedStates) {
          if (!revStates.has(s) && isCurrent) newStates.add(s);
          revStates.add(s);
        }
        for (const e of st.traversedEdges) {
          const k = `${e.from}\u0000${e.to}`;
          if (!revEdges.has(k) && isCurrent) newEdges.add(k);
          revEdges.add(k);
          record(k,e.symbol);
          revStates.add(e.from);
          revStates.add(e.to);
        }
        for (const ee of st.epsilonEdges) {
          const k = `${ee.from}\u0000${ee.to}`;
          if (!revEdges.has(k) && isCurrent) newEdges.add(k);
          revEdges.add(k);
          record(k,EPSILON);
          revStates.add(ee.from);
          revStates.add(ee.to);
        }
      }
    }

    const activeSet = new Set<string>(initialOnly ? [automaton.start] : currentStep?.currentStates ?? []);
    const destSet = new Set<string>(
      currentStep && currentStep.stepIndex > 0 ? currentStep.currentStates : []
    );
    const actEdges = new Set<string>();
    if (currentStep) {
      for (const e of currentStep.traversedEdges) {
        actEdges.add(`${e.from}\u0000${e.to}`);
      }
      for (const ee of currentStep.epsilonEdges) {
        actEdges.add(`${ee.from}\u0000${ee.to}`);
      }
    }

    if (focus) {
      focus.from.forEach((s,i)=>{
        activeSet.add(s);
        destSet.add(focus.to[i]!);
        actEdges.add(s+'\u0000'+focus.to[i]);
      });
    }
    return {
      labelsSeen,
      revealedStates: revStates,
      revealedEdges: revEdges,
      activeStates: activeSet,
      destinationStates: destSet,
      activeEdgeKeys: actEdges,
      newlyRevealedEdges: newEdges,
      newlyRevealedStates: newStates,
    };
  }, [automaton, mergedEdges, steps, currentStepIndex, showFullMachine, currentStep, initialOnly, focus]);

  const viewport = useRef<HTMLDivElement | null>(null);
  const [narrow,setNarrow] = useState(false);
  const breakpoint=epsilonRows ? 850 : minimizingFor ? 515 : longNfa ? (longNfa==='nfa-abcabb' ? 780 : 655) : conversionFor ? 435 : 0;
  // Measure before the first paint so a phone starts with the same grid as step one.
  const measureGrid=useCallback((el:HTMLDivElement|null)=>{
    viewport.current=el;
    if (el) setNarrow(el.clientWidth<breakpoint);
  },[breakpoint]);
  useEffect(()=>{
    const el = viewport.current;
    if (!el || !breakpoint) return;
    const observer=new ResizeObserver(([entry])=>setNarrow(entry!.contentRect.width<breakpoint));
    observer.observe(el);
    return ()=>observer.disconnect();
  },[breakpoint]);
  const plan = useMemo(()=>{
    if (minimizingFor) return minimizationLayout(minimizingFor,narrow);
    if (conversionFor) return conversionLayout(conversionFor,narrow);
    if (epsilonRows && !initialOnly) return epsilonLayout(automaton,narrow);
    if (longNfa && !initialOnly) return nfaLayout(automaton,longNfa,narrow);
    return null;
  },[minimizingFor,conversionFor,narrow,epsilonRows,longNfa,automaton,initialOnly]);
  const NODE_R = plan?.r ?? Math.max(26,Math.min(56,Math.max(...automaton.states.map(s=>s.length),0)*3.6+8));
  const visibleEdges = mergedEdges.filter(edge=>revealedEdges.has(edge.key));
  const row=rowLayout(automaton,revealedStates,visibleEdges,NODE_R,skipsBelow);
  const {arc,spacing}=row;
  const {positions,width,height}=plan ?? row;
  useEffect(() => {
    const pane = viewport.current;
    // On small screens the first active state can be a permanent search
    // loop. Keep the furthest active state in view as the match grows.
    const active = epsilonRows && pane
      ? [...pane.querySelectorAll<SVGGElement>('[data-current="true"]')].sort((a,b)=>
          Number(b.querySelector('circle')?.getAttribute('cx'))-Number(a.querySelector('circle')?.getAttribute('cx')))[0]
      : pane?.querySelector('[data-current="true"]');
    if (!pane || !active) return;
    const box = pane.getBoundingClientRect();
    const node = active.getBoundingClientRect();
    if (node.left < box.left || node.right > box.right) pane.scrollLeft += node.left - box.left - (box.width - node.width) / 2;
    if (node.top < box.top || node.bottom > box.bottom) pane.scrollTop += node.top - box.top - (box.height - node.height) / 2;
  }, [currentStep, automaton, focus, width, height, epsilonRows]);

  const finalSet = new Set(automaton.finals);
  const startPos = positions.get(automaton.start);

  return (
    <>
    <div data-part={study?.part} ref={minimizingFor || epsilonRows ? measureGrid : viewport} role="region" aria-label="State diagram" tabIndex={0} className="toc-states graph-viewport rounded-[var(--radius-md)] border border-subtle diagram-grid-bg">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={
          caption ??
          `State diagram for ${automaton.name ?? automaton.kind} showing ${revealedStates.size} of ${automaton.states.length} states`
        }
        className="w-full h-auto select-none block mx-auto"
        style={{minWidth: plan?.fit ? 0 : Math.round(width * 0.84), maxWidth: width}}
      >
        <defs>
          <marker
            id={marker + "-default"}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth={plan ? 6 : 7}
            markerHeight={plan ? 6 : 7}
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--diagram-edge-stroke)" />
          </marker>
          <marker
            id={marker + "-active"}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth={plan ? 5 : 8}
            markerHeight={plan ? 5 : 8}
            orient="auto-start-reverse"
          >
            <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="var(--diagram-edge-active)" />
          </marker>
        </defs>

        {/* Initial start arrow */}
        {startPos && revealedStates.has(automaton.start) && (
          <g>
            <line
              x1={startPos.x - NODE_R - 36}
              y1={startPos.y}
              x2={startPos.x - NODE_R - 4}
              y2={startPos.y}
              stroke="var(--diagram-edge-stroke)"
              strokeWidth={2.5}
              markerEnd={'url(#' + marker + '-default)'}
            />
            <text
              x={startPos.x - NODE_R - (plan ? 4 : 42)}
              y={startPos.y - 6}
              textAnchor="end"
              fontSize="11"
              fontFamily="var(--font-mono)"
              fontWeight="600"
              fill="var(--diagram-edge-stroke)"
            >
              start
            </text>
          </g>
        )}

        {/* Transition edges */}
        {visibleEdges.sort((a,b)=>Number(activeEdgeKeys.has(a.key))-Number(activeEdgeKeys.has(b.key))).map((edge) => {
          const pFrom = positions.get(edge.from);
          const pTo = positions.get(edge.to);
          if (!pFrom || !pTo) return null;

          const isActive = activeEdgeKeys.has(edge.key);
          const isNew = newlyRevealedEdges.has(edge.key);
          const labels = labelsSeen.get(edge.key);
          const labelText = isActive && focus && edge.labels.length === 1 ? focus.symbol : (labels ? [...labels] : edge.labels).join(plan && narrow ? ',' : ', ');
          const strokeColor = isActive
            ? 'var(--diagram-edge-active)'
            : 'var(--diagram-edge-stroke)';
          const strokeWidth = isActive ? 3 : 1.75;
          const freeNow = currentStep?.epsilonEdges.some(e=>e.from===edge.from&&e.to===edge.to) || (isActive&&focus?.symbol===EPSILON);
          const dashArray = labelText === EPSILON || freeNow ? '5 4' : undefined;

          // Follow the exact SVG curve, including return arrows and loops.
          // A new step restarts the dot even when it follows the same edge.
          const traveller=(d:string)=>isActive && motionStep>0 && !study?.part
            ? <circle key={motionStep} aria-hidden="true" className="edge-traveller" r="5"
                style={{offsetPath:'path("'+d+'")',animationDelay:freeNow&&currentStep?.symbolRead?'200ms':'0ms'}}/>
            : null;

          // Self-loop
          if (!plan && edge.from === edge.to) {
            const sx = pFrom.x - 14;
            const sy = pFrom.y - NODE_R + 2;
            const ex = pFrom.x + 14;
            const ey = pFrom.y - NODE_R + 2;
            const c1x = pFrom.x - 36;
            const c1y = pFrom.y - NODE_R - 54;
            const c2x = pFrom.x + 36;
            const c2y = pFrom.y - NODE_R - 54;
            const d = `M ${sx} ${sy} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${ex} ${ey}`;
            const labelX = pFrom.x;
            const labelY = pFrom.y - NODE_R - 46;

            return (
              <g key={edge.key} data-symbol={labelText} data-highlighted={isActive} opacity={focus && !isActive ? 0.48 : 1}>
                <path
                  d={d}
                  fill="none"
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  strokeDasharray={dashArray}
                  markerEnd={isActive ? 'url(#' + marker + '-active)' : 'url(#' + marker + '-default)'}
                  className={isNew && !dashArray ? 'animate-edge-draw' : undefined}
                />
                {traveller(d)}
                <rect
                  x={labelX - Math.max(14, labelText.length * 4.5 + 8)}
                  y={labelY - 11}
                  width={Math.max(28, labelText.length * 9 + 16)}
                  height={20}
                  rx={6}
                  fill="var(--bg-surface)"
                  stroke={isActive ? 'var(--diagram-edge-active)' : 'var(--border-subtle)'}
                  strokeWidth={1}
                />
                <text
                  x={labelX}
                  y={labelY + 3}
                  textAnchor="middle"
                  fontSize="15"
                  fontFamily="var(--font-mono)"
                  fontWeight={isActive ? '700' : '600'}
                  fill={isActive ? 'var(--diagram-edge-active)' : 'var(--text-primary)'}
                >
                  {labelText}
                </text>
              </g>
            );
          }

          const {d,labelX,labelY} = plan ? plan.route(edge.from,edge.to) : (() => {
            // Adjacent forward arrows are straight. Skips usually go above, returns below.
            const span = Math.round((pTo.x - pFrom.x)/spacing);
            const offset = arc(span);
            const direction = Math.sign(span);
            const side = Math.sign(offset);
            const dx = offset ? 0.68 : 1;
            const dy = side * Math.sqrt(1-dx*dx);
            const sx = pFrom.x + direction*NODE_R*dx;
            const ex = pTo.x - direction*(NODE_R+3)*dx;
            const sy = pFrom.y + NODE_R*dy;
            const ey = pTo.y + (NODE_R+3)*dy;
            const midX = (pFrom.x+pTo.x)/2;
            const controlY = pFrom.y+(offset-dy*(NODE_R+1.5)/4)*4/3;
            const d = offset
              ? `M ${sx} ${sy} C ${sx+direction*32} ${controlY}, ${ex-direction*32} ${controlY}, ${ex} ${ey}`
              : `M ${sx} ${sy} L ${ex} ${ey}`;
            const labelX = midX;
            const labelY = pFrom.y + (offset || -14);
            return {d,labelX,labelY};
          })();
          const pillW = plan && narrow ? Math.max(23,labelText.length*9.6+9) : Math.max(24, labelText.length*8.5+14);

          return (
            <g key={edge.key} data-symbol={labelText} data-highlighted={isActive} opacity={focus && !isActive ? 0.48 : 1}>
              <path
                d={d}
                fill="none"
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={dashArray}
                markerEnd={isActive ? 'url(#' + marker + '-active)' : 'url(#' + marker + '-default)'}
                className={isNew && !dashArray ? 'animate-edge-draw' : undefined}
              />
              {traveller(d)}
              <rect
                x={labelX - pillW / 2}
                y={labelY - 10}
                width={pillW}
                height={19}
                rx={6}
                fill="var(--bg-surface)"
                stroke={isActive ? 'var(--diagram-edge-active)' : 'var(--border-subtle)'}
                strokeWidth={1}
              />
              <text
                x={labelX}
                y={labelY + 3.5}
                textAnchor="middle"
                fontSize={plan && narrow ? 16 : 15}
                fontFamily="var(--font-mono)"
                fontWeight={isActive ? '700' : '600'}
                fill={isActive ? 'var(--diagram-edge-active)' : 'var(--text-primary)'}
              >
                {labelText}
              </text>
            </g>
          );
        })}

        {/* State nodes */}
        {automaton.states.map((stateId) => {
          if (!revealedStates.has(stateId)) return null;
          const pos = positions.get(stateId);
          if (!pos) return null;

          const shown = label(stateId);
          const isFinal = finalSet.has(stateId);
          const isActive = activeStates.has(stateId);
          const isDest = destinationStates.has(stateId);
          const isNewNode = newlyRevealedStates.has(stateId);

          const group=study?.groups?.findIndex(row=>row.includes(stateId) || '['+row.join(',')+']'===stateId)??-1;
          const marked=inspected===stateId || study?.part==='Q' || (study?.part==='s' && automaton.start===stateId)
            || (study?.part==='F' && isFinal) || study?.pair?.includes(stateId);
          const tint=group>=0 ? groupColor(group) : undefined;
          const fill = isActive
            ? 'var(--diagram-node-active-fill)'
            : isDest
              ? 'var(--diagram-node-dest-fill)'
              : tint ? 'color-mix(in srgb, '+tint+' 14%, var(--diagram-node-fill))' : 'var(--diagram-node-fill)';
          const stroke = isActive
            ? 'var(--diagram-node-active-stroke)'
            : isDest
              ? 'var(--diagram-node-dest-stroke)'
              : tint ?? (isFinal
                ? 'var(--diagram-node-final-stroke)'
                : 'var(--diagram-node-stroke)');

          return (
            <g
              key={stateId}
              data-state={stateId}
              role={study?'button':undefined}
              tabIndex={study?0:undefined}
              aria-label={study?'State meaning for '+shown:undefined}
              aria-pressed={study?inspected===stateId:undefined}
              onClick={study?()=>inspect(stateId):undefined}
              onKeyDown={study?e=>{
                if(e.key==='Enter'||e.key===' '){e.preventDefault();inspect(stateId);}
                if(e.key==='Escape')select(undefined);
              }:undefined}
              data-current={isActive}
              className={`${isActive ? 'animate-node-pulse' : ''} ${
                isNewNode ? 'animate-node-fade-in' : ''
              }`}
            >
              <circle
                cx={pos.x}
                cy={pos.y}
                r={NODE_R}
                fill={fill}
                stroke={stroke}
                strokeWidth={isActive ? 3 : 2}
              />
              {marked && <circle cx={pos.x} cy={pos.y} r={NODE_R+4.5} fill="none"
                stroke="var(--accent-primary)" strokeWidth={3} strokeDasharray="5 3"/>}
              {isFinal && (
                <circle
                  cx={pos.x}
                  cy={pos.y}
                  r={NODE_R - 5}
                  fill="none"
                  stroke={isActive || tint ? 'var(--diagram-node-final-stroke)' : stroke}
                  strokeWidth={2}
                />
              )}
              <text
                x={pos.x}
                y={pos.y + 4}
                textAnchor="middle"
                fontSize={shown.length > 4 ? (plan ? 14 : 12) : shown.length > 3 ? (plan && narrow ? 16 : 14) : 17}
                textLength={plan && shown.length>4 ? NODE_R*2-15 : shown.length>13 ? NODE_R*2-14 : undefined}
                lengthAdjust="spacingAndGlyphs"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill="var(--text-primary)"
              >
                {shown}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
    {names && automaton.finals.some(s=>revealedStates.has(s) && label(s)!==s) &&
      <div className="study-line text-sm text-secondary [overflow-wrap:anywhere]">
        <span>{automaton.finals.length===1?'Final state':'Final states'}</span>
        {automaton.finals.filter(s=>revealedStates.has(s) && label(s)!==s).map(s=>
          <code key={s}>{label(s)} = {s}</code>)}
      </div>}
    {inspected && revealedStates.has(inspected) && <div className="study-note" role="status">
      <div><b className="text-accent">{label(inspected)}</b>{inspected===automaton.start?' · Start':''}{automaton.finals.includes(inspected)?' · Final':''}
        <p>{stateMeaning(automaton,inspected,{...study,names})}</p></div>
      <button type="button" onClick={()=>select(undefined)}>Close</button>
    </div>}
    </>
  );
}
