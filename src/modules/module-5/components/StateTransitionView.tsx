import type { TMDefinition, TMTransition } from '../engine/turingMachine';

interface StateTransitionViewProps {
  machine: TMDefinition;
  currentState: string;
  appliedTransition: TMTransition | null;
}

export function StateTransitionView({
  machine,
  currentState,
  appliedTransition,
}: StateTransitionViewProps) {
  const states = machine.states;
  const acceptSet = new Set(machine.acceptStates);

  // Generous viewBox and adaptive spacing for larger state counts
  const extraStates = Math.max(0, states.length - 6);
  const width = 560 + extraStates * 36;
  const height = 280 + extraStates * 24;
  const cx = width / 2;
  const cy = height / 2;
  const rx = Math.min(width / 2 - 78, 185 + extraStates * 18);
  const ry = Math.min(height / 2 - 54, 84 + extraStates * 12);

  const positions = new Map<string, { x: number; y: number }>();
  states.forEach((st, idx) => {
    const angle = Math.PI + (idx / Math.max(1, states.length)) * 2 * Math.PI;
    positions.set(st, {
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
    });
  });

  // Group transitions by (from -> to) edge so labels stack cleanly on separate lines
  const edgeMap = new Map<
    string,
    { from: string; to: string; labels: string[]; isActive: boolean }
  >();
  for (const t of machine.transitions) {
    const key = `${t.fromState}->${t.nextState}`;
    const isThisActive =
      appliedTransition !== null &&
      appliedTransition.fromState === t.fromState &&
      appliedTransition.readSymbol === t.readSymbol &&
      appliedTransition.nextState === t.nextState;

    const existing = edgeMap.get(key);
    const label = `${t.readSymbol}/${t.writeSymbol},${t.move}`;
    if (existing) {
      existing.labels.push(label);
      if (isThisActive) existing.isActive = true;
    } else {
      edgeMap.set(key, {
        from: t.fromState,
        to: t.nextState,
        labels: [label],
        isActive: isThisActive,
      });
    }
  }

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {/* State Diagram */}
      <div className="min-w-0 rounded-lg border border-border-subtle bg-canvas p-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h4 className="text-xs font-semibold uppercase tracking-wide text-ink-muted">
            State Diagram
          </h4>
          <span className="text-[11px] text-ink-muted">Double ring = Accepting state</span>
        </div>
        <div className="overflow-x-auto pb-1">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            style={{ maxWidth: `${width}px` }}
            className="mx-auto h-auto w-full"
            role="img"
            aria-label="Turing machine state transition diagram"
          >
            <defs>
              <marker
                id="tm-arrow"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="5"
                markerHeight="5"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-ink-muted" />
              </marker>
              <marker
                id="tm-arrow-active"
                viewBox="0 0 10 10"
                refX="9"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="currentColor" className="text-accent" />
              </marker>
            </defs>

            {/* Edges */}
            {Array.from(edgeMap.values()).map((edge) => {
              const p1 = positions.get(edge.from);
              const p2 = positions.get(edge.to);
              if (!p1 || !p2) return null;

              const lines =
                edge.labels.length > 3
                  ? [...edge.labels.slice(0, 2), `+${edge.labels.length - 2} more`]
                  : edge.labels;

              if (edge.from === edge.to) {
                // Self-loop positioned outward from center with stacked lines outside the loop
                const dx = p1.x - cx;
                const dy = p1.y - cy;
                const norm = Math.hypot(dx, dy) || 1;
                const ux = dx / norm;
                const uy = dy / norm;

                const loopCx = p1.x + ux * 24;
                const loopCy = p1.y + uy * 24;
                const labelX = p1.x + ux * 52;
                const labelBaseY =
                  p1.y + uy * 48 - ((lines.length - 1) * 12) / 2;

                return (
                  <g key={`${edge.from}->${edge.to}`}>
                    {edge.labels.length > 3 && <title>{edge.labels.join(', ')}</title>}
                    <circle
                      cx={loopCx}
                      cy={loopCy}
                      r={14}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={edge.isActive ? 2.2 : 1.3}
                      className={edge.isActive ? 'text-accent' : 'text-border-strong'}
                    />
                    <text
                      x={labelX}
                      y={labelBaseY}
                      textAnchor="middle"
                      className={`fill-current font-mono text-[11px] ${
                        edge.isActive ? 'text-accent font-bold' : 'text-ink-secondary'
                      }`}
                    >
                      {lines.map((line, i) => (
                        <tspan key={i} x={labelX} dy={i === 0 ? 0 : 12}>
                          {line}
                        </tspan>
                      ))}
                    </text>
                  </g>
                );
              }

              const dx = p2.x - p1.x;
              const dy = p2.y - p1.y;
              const dist = Math.hypot(dx, dy) || 1;
              const ux = dx / dist;
              const uy = dy / dist;
              const r = 20;

              const sx = p1.x + ux * r;
              const sy = p1.y + uy * r;
              const ex = p2.x - ux * (r + 3);
              const ey = p2.y - uy * (r + 3);

              // Slight curve offset so bidirectional edges don't overlap
              const curveOffset = 18;
              const mx = (sx + ex) / 2 - uy * curveOffset;
              const my = (sy + ey) / 2 + ux * curveOffset;
              const labelBaseY = my - 5 - (lines.length - 1) * 11;

              return (
                <g key={`${edge.from}->${edge.to}`}>
                  {edge.labels.length > 3 && <title>{edge.labels.join(', ')}</title>}
                  <path
                    d={`M ${sx} ${sy} Q ${mx} ${my} ${ex} ${ey}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={edge.isActive ? 2.4 : 1.3}
                    markerEnd={edge.isActive ? 'url(#tm-arrow-active)' : 'url(#tm-arrow)'}
                    className={edge.isActive ? 'text-accent' : 'text-border-strong'}
                  />
                  <text
                    x={mx}
                    y={labelBaseY}
                    textAnchor="middle"
                    className={`fill-current font-mono text-[11px] ${
                      edge.isActive ? 'text-accent font-bold' : 'text-ink-secondary'
                    }`}
                  >
                    {lines.map((line, i) => (
                      <tspan key={i} x={mx} dy={i === 0 ? 0 : 12}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}

            {/* State nodes */}
            {states.map((st) => {
              const pos = positions.get(st);
              if (!pos) return null;
              const isCurrent = st === currentState;
              const isAccept = acceptSet.has(st);
              const isStart = st === machine.startState;

              return (
                <g key={st}>
                  {isStart && (
                    <line
                      x1={pos.x - 36}
                      y1={pos.y}
                      x2={pos.x - 22}
                      y2={pos.y}
                      stroke="currentColor"
                      strokeWidth={1.6}
                      markerEnd="url(#tm-arrow)"
                      className="text-ink-secondary"
                    />
                  )}
                  <circle
                    cx={pos.x}
                    cy={pos.y}
                    r={19}
                    className={`transition-colors ${
                      isCurrent
                        ? 'fill-accent-soft stroke-accent'
                        : isAccept
                          ? 'fill-accept-soft stroke-accept'
                          : 'fill-surface stroke-border-strong'
                    }`}
                    strokeWidth={isCurrent ? 2.5 : 1.5}
                  />
                  {isAccept && (
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={15}
                      fill="none"
                      className={isCurrent ? 'stroke-accent' : 'stroke-accept'}
                      strokeWidth={1.2}
                    />
                  )}
                  <text
                    x={pos.x}
                    y={pos.y + 4}
                    textAnchor="middle"
                    className={`fill-current font-mono text-xs font-semibold ${
                      isCurrent ? 'text-accent' : 'text-ink'
                    }`}
                  >
                    {st}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Transition Table */}
      <div className="min-w-0 rounded-lg border border-border-subtle bg-canvas p-3">
        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Transition Function δ(q, X)
        </h4>
        <div className="max-h-64 overflow-y-auto rounded border border-border-subtle bg-surface">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="sticky top-0 bg-elevated text-ink-secondary">
              <tr>
                <th className="border-b border-border-subtle px-2.5 py-1.5">State</th>
                <th className="border-b border-border-subtle px-2.5 py-1.5">Read</th>
                <th className="border-b border-border-subtle px-2.5 py-1.5">Next</th>
                <th className="border-b border-border-subtle px-2.5 py-1.5">Write</th>
                <th className="border-b border-border-subtle px-2.5 py-1.5">Move</th>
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
                    <td className="border-b border-border-subtle/60 px-2.5 py-1">{t.fromState}</td>
                    <td className="border-b border-border-subtle/60 px-2.5 py-1">{t.readSymbol}</td>
                    <td className="border-b border-border-subtle/60 px-2.5 py-1">{t.nextState}</td>
                    <td className="border-b border-border-subtle/60 px-2.5 py-1">{t.writeSymbol}</td>
                    <td className="border-b border-border-subtle/60 px-2.5 py-1">{t.move}</td>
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
