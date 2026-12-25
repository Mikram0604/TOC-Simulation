// All coordinates are in the SVG viewBox. Keep semantic edge IDs separate
// from grouped drawings so each symbol can move independently.
export const escapeHtml = (value) =>
  String(value ?? '').replace(
    /[&<>"']/g,
    (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
  )
export const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y)
export const clip = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
export const along = (p, q, d) => {
  const r = distance(p, q) || 1
  return { x: p.x + (d * (q.x - p.x)) / r, y: p.y + (d * (q.y - p.y)) / r }
}
const xy = (p) => p.x + ' ' + p.y
const clamp = (p, w, h, m = 20) => ({ x: clip(p.x, m, w - m), y: clip(p.y, m, h - m - 15) })
function point(p, q, c, t) {
  return {
    x: (1 - t) ** 2 * p.x + 2 * t * (1 - t) * c.x + t * t * q.x,
    y: (1 - t) ** 2 * p.y + 2 * t * (1 - t) * c.y + t * t * q.y,
  }
}
function turn(p, a, d) {
  return { x: p.x + d * Math.cos(a), y: p.y + d * Math.sin(a) }
}
function penalty(p, w, h, nodes) {
  return (
    5 * distance(p, clamp(p, w, h, 23)) +
    nodes.reduce((acc, v) => acc + Math.max(0, 56 - distance(p, v)), 0)
  )
}
function loop(p, w, h, nodes) {
  const angles = [
    -Math.PI / 2,
    Math.PI / 2,
    0,
    Math.PI,
    -0.75 * Math.PI,
    -0.25 * Math.PI,
    0.75 * Math.PI,
    0.25 * Math.PI,
  ]
  const score = (a) => penalty(turn(p, a, 106), w, h, nodes) + penalty(turn(p, a, 82), w, h, nodes)
  const a = angles.reduce((best, v) => (score(v) < score(best) ? v : best))
  const start = turn(p, a - 0.74, 33),
    end = turn(p, a + 0.74, 34)
  const c = turn(p, a - 0.48, 122),
    d = turn(p, a + 0.48, 122)
  return {
    start,
    end,
    mid: turn(p, a, 89),
    normal: { x: Math.cos(a), y: Math.sin(a) },
    path: `M${xy(start)} C${xy(c)} ${xy(d)} ${xy(end)}`,
  }
}
function route(p, q, w, h, reverse, style, others) {
  if (p === q) return loop(p, w, h, others)
  const r = distance(p, q),
    nx = (q.y - p.y) / r,
    ny = (p.x - q.x) / r
  const candidates =
    style === 'straight'
      ? [0]
      : style === 'curve'
        ? [110, 170, 64]
        : style === 'opposite'
          ? [-110, -170, -64]
          : reverse
            ? [80, 143, 200, -95]
            : [0, 98, -98, 164, -164, 226, -226]
  let best
  for (const amount of candidates) {
    const c = { x: (p.x + q.x) / 2 + nx * amount, y: (p.y + q.y) / 2 + ny * amount }
    const start = along(p, c, 32.5),
      end = along(q, c, 34)
    const mid = point(start, end, c, 0.5)
    let cost = 0.04 * Math.abs(amount) + penalty(mid, w, h, others)
    for (let k = 0; k <= 16; k++) {
      const t = point(start, end, c, k / 16)
      cost += distance(t, clamp(t, w, h, 9)) * 4
      for (const s of others) cost += Math.max(0, 43 - distance(t, s))
    }
    if (!best || cost < best.cost)
      best = {
        start,
        end,
        mid,
        normal: { x: nx, y: ny },
        cost,
        path: `M${xy(start)} Q${xy(c)} ${xy(end)}`,
      }
  }
  return best
}
const colours = ['text-secondary', 'accent-primary', 'status-warn', 'status-accept']
const path = (d, k = 0, extra = '') =>
  `<path class="line" d="${d}" stroke="var(--${colours[k]})" stroke-width="${k ? 3.3 : 2.3}" fill="none" marker-end="url(#tip${k})" ${extra}/>`
export const edgeKey = (e) => e.from + ' ' + e.to
const styleGroup = (tag, s) => `<g ${tag} transform="translate(${s.x} ${s.y})">`
function labelPoints(g, w, h, points, placed) {
  let best
  const n = g.ids.length
  for (const sign of [1, -1]) {
    for (const gap of [23, 43, 64]) {
      for (const cols of new Set([n, Math.min(n, 3), 1])) {
        const rows = Math.ceil(n / cols)
        const off =
          sign * (gap + Math.abs(g.normal.y) * (rows - 1) * 16 + Math.abs(g.normal.x) * (cols - 1) * 16)
        const x = g.mid.x + off * g.normal.x,
          y = g.mid.y + off * g.normal.y
        const locations = g.ids.map((_, i) => {
          const cnt = Math.min(cols, n - Math.floor(i / cols) * cols)
          return {
            x: x + ((i % cols) - (cnt - 1) / 2) * 33,
            y: y + (Math.floor(i / cols) - (rows - 1) / 2) * 33,
          }
        })
        let cost = (gap - 23) * 0.65 + (sign < 0 ? 8 : 0) + (rows - 1) * 6
        for (const a of locations) {
          cost += penalty(a, w, h, points) * 9
          for (const b of placed) cost += Math.max(0, 35 - distance(a, b)) * 12
        }
        if (!best || cost < best.cost) best = { locations, cost }
      }
    }
  }
  return best.locations.map((p) => clamp(p, w, h, 17))
}
export function drawDiagram({
  m,
  pos,
  styles,
  selected,
  edge,
  width: w,
  height: h,
  frame: f,
  gesture,
  target,
}) {
  const groups = new Map(),
    points = Object.values(pos),
    taken = [],
    stubs = new Map()
  const defs = colours
    .map(
      (token, i) =>
        `<marker id="tip${i}" orient="auto" markerWidth="12" markerHeight="12" refX="9" refY="5" markerUnits="userSpaceOnUse" viewBox="0 0 10 10"><path d="M0 0L10 5L0 10Z" fill="var(--${token})"/></marker>`,
    )
    .join('')
  let html = '<defs>' + defs + '</defs>',
    nodes = '',
    labels = '',
    handles = ''
  m.edges.forEach((e, i) => {
    const key = edgeKey(e)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(i)
  })
  for (const [key, ids] of groups) {
    const [a, b] = key.split(' '),
      p = pos[a],
      q = pos[b]
    const g = route(
      p,
      q,
      w,
      h,
      groups.has(b + ' ' + a),
      styles[key],
      points.filter((v) => v !== p && v !== q),
    )
    const chosen = ids.includes(edge)
    const id = chosen ? edge : ids[0]
    const ink =
      chosen || ids.some((i) => f?.via.includes(i)) ? 1 : ids.some((i) => m.edges[i].on === '?') ? 2 : 0
    html +=
      `<path class="edgeHit" data-wire="${id}" d="${g.path}"><title>${escapeHtml(a)} → ${escapeHtml(b)} · Drag to redirect</title></path>` +
      path(g.path, ink)
    taken.push(g.start, g.end)
    stubs.set(key, { ...g, ids })
    if (chosen) {
      for (const [side, p] of [
        ['from', g.start],
        ['to', g.end],
      ]) {
        handles +=
          styleGroup(`data-side="${side}" data-id="${edge}"`, p) +
          `<title>Drag to change ${side === 'to' ? 'destination' : 'source'}</title><circle r="14" fill="transparent"/><circle r="7" fill="var(--bg-surface)" stroke="var(--accent-primary)" stroke-width="3"/></g>`
      }
    }
  }
  const start = pos[m.start]
  if (start) {
    const angles = [Math.PI, Math.PI * 1.25, Math.PI * 0.75, -Math.PI / 2, Math.PI / 2, 0]
    const score = (a) => {
      const end = turn(start, a, 34),
        outside = turn(start, a, 72)
      return (
        distance(outside, clamp(outside, w, h, 5)) * 4 +
        points
          .filter((p) => p !== start)
          .reduce((sum, v) => sum + Math.max(0, 50 - distance(outside, v)), 0) +
        taken.reduce((t, v) => t + Math.max(0, 24 - distance(end, v)), 0)
      )
    }
    const a = angles.reduce((b, v) => (score(v) < score(b) ? v : b))
    const from = turn(start, a, 69),
      end = turn(start, a, 34)
    html += path('M' + xy(from) + 'L' + xy(end))
    taken.push(end)
  }
  for (const [key, g] of stubs) {
    const coords = labelPoints(g, w, h, points, taken)
    taken.push(...coords)
    g.ids.forEach((id, j) => {
      const e = m.edges[id],
        hot = id === edge || f?.via.includes(id)
      const safeTitle = escapeHtml(`${e.from} to ${e.to} on ${e.on}`)
      labels +=
        styleGroup(
          `data-label="${id}" class="${hot ? 'picked ' : ''}${e.on === '?' ? 'unread' : ''}" tabindex="0" role="button" aria-label="${safeTitle}"`,
          coords[j],
        ) +
        `<title>${safeTitle} · Drag to a state or another arrow</title><rect class="tagBox" width="30" height="29" x="-15" y="-14.5" rx="8"/><text>${escapeHtml(e.on)}</text></g>`
    })
  }
  for (const s of m.states) {
    const p = pos[s],
      final = m.finals.includes(s),
      active = f?.active.includes(s),
      sel = s === selected && edge < 0,
      safeS = escapeHtml(s)
    nodes += styleGroup(
      `data-state="${safeS}" class="${final ? 'final ' : ''}${active ? 'current ' : ''}${sel && !f ? 'picked ' : ''}${s === target ? 'magnet' : ''}" role="button" tabindex="0" aria-label="${safeS}${s === m.start ? ', start' : ''}${final ? ', final' : ''}${active ? ', active' : ''}"`,
      p,
    )
    nodes += `<title>${safeS} · Drag to move. Double-click to rename.</title><circle class="node" r="31"/>${final ? '<circle class="ring" r="25" stroke="var(--status-accept)" stroke-width="2.3" fill="none"/>' : ''}<text style="font-size:${s.length > 3 ? 13 : 18}px">${safeS}</text></g>`
    const candidates = [-0.79, 0.79, -2.35, 2.35, -1.57, 1.57, 0, Math.PI].map((a) => turn(p, a, 34))
    const cost = (c) =>
      taken.reduce((v, q) => v + Math.max(0, 30 - distance(c, q)), 0) +
      points.filter((q) => q !== p).reduce((v, q) => v + Math.max(0, 51 - distance(c, q)), 0)
    const port = candidates.reduce((a, b) => (cost(b) < cost(a) ? b : a))
    taken.push(port)
    nodes +=
      styleGroup(`data-handle="${safeS}"`, port) +
      `<title>Drag from ${safeS} to another state, or back to ${safeS} for a loop</title><circle r="17" fill="transparent"/><circle class="port" r="12.8"/><path d="M-4 4L4 -4M-3 -4H4V3" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" fill="none" pointer-events="none"/></g>`
  }
  if (!m.states.length) nodes = `<text x="${w / 2}" y="${h / 2}">Drop a state here to begin</text>`
  let ghost = ''
  if (gesture?.moved) {
    const { tip, anchor, side } = gesture
    if (anchor && pos[anchor]) {
      const p = pos[anchor],
        q = target ? pos[target] : tip
      const preview = target
        ? route(
            side === 'from' ? q : p,
            side === 'from' ? p : q,
            w,
            h,
            false,
            undefined,
            points.filter((v) => v !== p && v !== q),
          ).path
        : side === 'from'
          ? 'M' + xy(q) + 'L' + xy(along(p, q, 33))
          : 'M' + xy(along(p, q, 33)) + 'L' + xy(q)
      ghost = path(preview, target ? 3 : 1, 'stroke-dasharray="7 5"')
    }
    if (gesture.type === 'add' || gesture.type === 'ring')
      ghost += `<circle cx="${tip.x}" cy="${tip.y}" r="31" fill="var(--accent-primary-soft)" fill-opacity=".55" stroke="var(--accent-primary)" stroke-width="2.5" stroke-dasharray="5 4"/>`
  }
  return html + nodes + labels + handles + '<g class="ghost">' + ghost + '</g>'
}
