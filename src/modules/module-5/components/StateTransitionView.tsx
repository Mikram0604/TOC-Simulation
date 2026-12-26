import { useId } from 'react';
import type { TMDefinition, TMTransition } from '../engine/turingMachine';

interface StateTransitionViewProps {
  machine: TMDefinition;
  currentState: string;
  appliedTransition: TMTransition | null;
}

type Point = [number, number];
interface GraphLayout {
  size: Point;
  nodes: Record<string, Point>;
  // Edge keys determine geometry only. All rules and labels come from the engine.
  labels: Record<string, Point>;
  curves?: Record<string, Point[]>;
  loops: Record<string, 'up' | 'down' | 'left' | 'right'>;
}

const pairs: GraphLayout = {
  size: [320, 276],
  nodes: { q0: [44, 111], q1: [150, 58], q2: [260, 111], q3: [44, 215], qf: [192, 215] },
  labels: {
    'q0-q1': [80, 62], 'q1-q1': [198, 26], 'q1-q2': [224, 62],
    'q2-q2': [288, 44], 'q2-q0': [152, 128], 'q0-q3': [76, 165],
    'q3-q3': [99, 246], 'q3-qf': [118, 202],
  },
  loops: { q1: 'up', q2: 'up', q3: 'down' },
};

const triples: GraphLayout = {
  size: [320, 316],
  nodes: { q0: [44, 111], q1: [150, 58], q2: [260, 111], q3: [164, 187], q4: [44, 256], qf: [185, 256] },
  labels: {
    ...pairs.labels, 'q2-q3': [229, 162], 'q3-q3': [249, 202],
    'q3-q0': [120, 134], 'q0-q4': [23, 194], 'q4-q4': [100, 287],
    'q4-qf': [107, 241], 'q0-qf': [141, 206],
  },
  curves: { 'q0-qf': [[92, 224]] },
  loops: { q1: 'up', q2: 'up', q3: 'right', q4: 'down' },
};

const palindrome: GraphLayout = {
  size: [320, 355],
  nodes: {
    q0: [34, 154], q1: [100, 59], q2: [100, 249], q3: [220, 59],
    q4: [220, 249], q5: [282, 154], qf: [150, 154],
  },
  labels: {
    'q0-q1': [40, 92], 'q0-q2': [98, 194], 'q0-qf': [92, 134],
    'q1-q1': [151, 19], 'q2-q2': [151, 295],
    'q1-q3': [160, 39], 'q2-q4': [160, 269],
    'q3-qf': [155, 99], 'q4-qf': [155, 210],
    'q3-q5': [277, 89], 'q4-q5': [219, 194],
    'q5-q5': [206, 154], 'q5-q0': [160, 340],
  },
  curves: { 'q5-q0': [[313, 378], [4, 378]] },
  loops: { q1: 'up', q2: 'down', q5: 'left' },
};

const substring: GraphLayout = {
  size: [320, 216],
  nodes: { q0: [44, 97], q1: [161, 97], q2: [161, 182], qf: [289, 182] },
  labels: {
    'q0-q0': [44, 24], 'q0-q1': [104, 53], 'q1-q0': [103, 141],
    'q1-q2': [192, 140], 'q2-q2': [75, 182], 'q2-qf': [226, 168],
  },
  curves: { 'q0-q1': [[103, 42]], 'q1-q0': [[103, 152]] },
  loops: { q0: 'up', q2: 'left' },
};

function edgePath(layout: GraphLayout, from: string, to: string): string {
  const [x, y] = layout.nodes[from];
  const [endX, endY] = layout.nodes[to];
  if (from === to) {
    const vectors: Record<string, Point> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [dx, dy] = vectors[layout.loops[from]];
    const point = (along: number, across: number) =>
      `${x + dx * along - dy * across} ${y + dy * along + dx * across}`;
    return `M ${point(14, -10)} C ${point(55, -35)} ${point(55, 35)} ${point(15, 10)}`;
  }

  const controls = layout.curves?.[`${from}-${to}`] ?? [];
  const offset = (cx: number, cy: number, [ax, ay]: Point, distance: number) => {
    const angle = Math.atan2(ay - cy, ax - cx);
    return `${cx + distance * Math.cos(angle)} ${cy + distance * Math.sin(angle)}`;
  };
  const start = offset(x, y, controls[0] ?? [endX, endY], 17);
  const end = offset(endX, endY, controls.at(-1) ?? [x, y], 19);
  return `M ${start} ${['L', 'Q', 'C'][controls.length]} ${controls.flat().join(' ')} ${end}`;
}

export function StateDiagram({
  machine,
  currentState,
  appliedTransition,
}: StateTransitionViewProps) {
  const marker = useId();
  const layout = machine.id === 'tm-palindrome' ? palindrome
    : machine.id === 'tm-contains-001' ? substring
    : machine.states.includes('q4') ? triples : pairs;
  const [width, height] = layout.size;
  const [startX, startY] = layout.nodes[machine.startState];
  const edges = new Map<string, TMTransition[]>();
  for (const rule of machine.transitions) {
    const key = `${rule.fromState}-${rule.nextState}`;
    const group = edges.get(key) ?? [];
    group.push(rule);
    edges.set(key, group);
  }

  return (
    <div className="m5-state-diagram min-w-0 rounded-lg border border-border-subtle bg-canvas p-3">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-ink">
          State diagram
        </h4>
        <span className="text-[11px] text-ink-muted">Read / write, move · Double ring = accept</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        className="block h-auto w-full max-h-[420px] font-mono"
        role="img"
        aria-label={`State diagram for ${machine.languageLabel}. Current state ${currentState}. Rules listed in the transition table.`}
      >
        <defs>
          {['normal', 'active'].map((variant) => (
            <marker key={variant} id={`${marker}-${variant}`} viewBox="0 0 10 10" refX="9" refY="5"
              markerWidth="6" markerHeight="6" orient="auto">
              <path d="M 0 0 L 10 5 L 0 10 z" className={variant === 'active' ? 'fill-accent' : 'fill-ink-muted'} />
            </marker>
          ))}
        </defs>
        <path d={`M 2 ${startY} H ${startX - 19}`} className="stroke-ink-secondary" strokeWidth="1.5" markerEnd={`url(#${marker}-normal)`} />
        {Array.from(edges, ([key, rules]) => {
          const active = rules.some(rule => rule === appliedTransition);
          const [x, y] = layout.labels[key];
          return (
            <g key={key}>
              <path
                d={edgePath(layout, rules[0].fromState, rules[0].nextState)}
                fill="none"
                className={active ? 'stroke-accent' : 'stroke-ink-muted'}
                strokeWidth={active ? 2 : 1.3}
                markerEnd={`url(#${marker}-${active ? 'active' : 'normal'})`}
              />
              {rules.map((rule, i) => (
                <text key={rule.readSymbol} x={x} y={y + (i - (rules.length - 1) / 2) * 14}
                  textAnchor="middle" dominantBaseline="central" fontSize="12"
                  className={rule === appliedTransition ? 'fill-accent font-bold' : 'fill-ink-secondary'}>
                  {`${rule.readSymbol}/${rule.writeSymbol},${rule.move}`}
                </text>
              ))}
            </g>
          );
        })}
        {machine.states.map((state) => {
          const [x, y] = layout.nodes[state];
          const current = state === currentState;
          const accept = machine.acceptStates.includes(state);
          return (
            <g key={state} transform={`translate(${x} ${y})`}>
              <circle r="17" strokeWidth={current ? 2.3 : 1.5}
                className={current ? 'fill-accent-soft stroke-accent' : accept
                  ? 'fill-accept-soft stroke-accept' : 'fill-surface stroke-border-strong'} />
              {accept && <circle r="13.5" fill="none" className={current ? 'stroke-accent' : 'stroke-accept'} />}
              <text textAnchor="middle" dominantBaseline="central" fontSize="13"
                className={current ? 'fill-accent font-bold' : 'fill-ink font-semibold'}>{state}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function StateTransitionView(props: StateTransitionViewProps) {
  const { machine, currentState, appliedTransition } = props;
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)]">
      <StateDiagram {...props} />

      {/* Compact Transition Function Table (~38% width on desktop) */}
      <div className="min-w-0 rounded-lg border border-border-subtle bg-canvas p-3">
        <h4 className="mb-2 text-sm font-semibold text-ink">
          Transition rules · δ(q, X)
        </h4>
        <div className="max-h-80 overflow-y-auto rounded border border-border-subtle bg-surface">
          <table className="w-full table-fixed border-collapse text-left font-mono text-xs">
            <thead className="sticky top-0 bg-elevated text-[11px] text-ink-secondary">
              <tr>
                <th className="w-[22%] whitespace-nowrap border-b border-border-subtle px-1 py-1.5">
                  State
                </th>
                <th className="w-[18%] whitespace-nowrap border-b border-border-subtle px-1 py-1.5">
                  Read
                </th>
                <th className="w-[22%] whitespace-nowrap border-b border-border-subtle px-1 py-1.5">
                  Next
                </th>
                <th className="w-[20%] whitespace-nowrap border-b border-border-subtle px-1 py-1.5">
                  Write
                </th>
                <th className="w-[18%] whitespace-nowrap border-b border-border-subtle px-1 py-1.5">
                  Move
                </th>
              </tr>
            </thead>
            <tbody>
              {machine.transitions.map((t, idx) => {
                const isActive =
                  appliedTransition !== null &&
                  appliedTransition.fromState === t.fromState &&
                  appliedTransition.readSymbol === t.readSymbol;
                return (
                  <tr
                    key={`${t.fromState}-${t.readSymbol}-${idx}`}
                    className={
                      isActive
                        ? 'bg-accent-soft font-semibold text-accent'
                        : t.fromState === currentState
                          ? 'bg-elevated/40 text-ink'
                          : 'text-ink-secondary'
                    }
                  >
                    <td className="whitespace-nowrap border-b border-border-subtle/60 px-1 py-1">
                      {t.fromState}
                    </td>
                    <td className="whitespace-nowrap border-b border-border-subtle/60 px-1 py-1">
                      {t.readSymbol}
                    </td>
                    <td className="whitespace-nowrap border-b border-border-subtle/60 px-1 py-1">
                      {t.nextState}
                    </td>
                    <td className="whitespace-nowrap border-b border-border-subtle/60 px-1 py-1">
                      {t.writeSymbol}
                    </td>
                    <td className="whitespace-nowrap border-b border-border-subtle/60 px-1 py-1">
                      {t.move}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
