import example from './pumpingExample.html?raw'
import { pumpWord, applications } from '../engine/pumping'
import { escapeHtml } from './diagram'
import { cases } from '../engine/pumpingCases'

// Keep engine formulas readable as plain text. Only exponent tokens become markup.
export function pumpingFormula(value) {
  return escapeHtml(value).replace(/\^(?:\{([q0-9+t]+)\}|([qi0-9]))/g,
    (_, group, symbol) => `<sup class="pl-power">${group ?? symbol}</sup>`)
}

export function loopDiagram(id, count = 1, animate = true) {
  const arrow = (d, dashed = false) =>
    `<path d="${d}" marker-end="url(#${id})" ${dashed ? 'stroke-dasharray="6 5"' : ''}/>`
  const node = (x, y, label, radius = 24) =>
    `<circle cx="${x}" cy="${y}" r="${radius}" fill="white"/><text x="${x}" y="${y}">${label}</text>`
  // The upper branch is a complete round trip. The moving point uses
  // the same state centres as the labelled accepting run.
  const route = 'M46 156H320' + 'L220 42H420L320 156'.repeat(count) + 'H594'
  return `<div class="pl-graph" tabindex="0" role="group" aria-label="Repeated-state diagram"><svg viewBox="0 0 640 250" role="img"
    aria-label="Start at q zero. Read x to reach q i. Read y to return to that same state, q j. Read z to finish at the double circle q m.">
    <defs><marker id="${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto">
    <path fill="currentColor" d="M0 0L10 5 0 10Z"/></marker></defs>
    <g stroke="currentColor" stroke-width="2.4" fill="none">
      ${arrow('M1 156H20')}${arrow('M70 156H151',true)}${arrow('M201 156H278')}
      ${arrow('M362 156H439')}${arrow('M489 156H565',true)}
      <g class="pl-loop" opacity="${count===0?'.5':'1'}">
        ${arrow('M299 132L237 62')}${arrow('M245 42H394',true)}${arrow('M404 61L341 132')}
        ${node(220,42,'qᵢ₊₁')}${node(420,42,'qⱼ₋₁')}
        <text x="231" y="104">aᵢ₊₁</text><text x="404" y="104">aⱼ</text>
        <text x="320" y="21">y</text>
      </g>
      ${node(46,156,'q₀')}${node(176,156,'qᵢ₋₁')}${node(464,156,'qⱼ₊₁')}${node(594,156,'qₘ',27)}
      <circle cx="594" cy="156" r="21"/>
      <ellipse cx="320" cy="156" rx="41" ry="28" fill="#dceaff" stroke="#174eb7"/>
      <text x="320" y="156">qᵢ=qⱼ</text>
      <text x="110" y="133">a₁…</text><text x="239" y="139">aᵢ</text>
      <text x="401" y="139">aⱼ₊₁</text><text x="526" y="133">…aₘ</text>
      <path d="M46 191q0 10 14 10h92q14 0 14 12q0-12 14-12h92q14 0 14-10
               M354 191q0 10 14 10h92q14 0 14 12q0-12 14-12h92q14 0 14-10"/>
      ${arrow('M320 185V213')}
      <text x="166" y="232">x</text><text x="320" y="232">y</text><text x="474" y="232">z</text>
    </g>
    ${animate ? `<circle class="pl-point" r="7" stroke="#704000" fill="#ffcb54">
      <animateMotion path="${route}" dur="${1.2 + count * .58}s" fill="freeze"/></circle>` : ''}
    </svg></div>`
}

export function parts() {
  return `<div class="pl-parts">
    <div><b>x</b>Before the loop</div><div><b>y</b>Loop</div><div><b>z</b>After the loop</div>
    <strong>|xy| ≤ n</strong><span>|y| ≥ 1</span></div>`
}

export function conditions() {
  return `<div class="pl-rules"><div><b><mark>|xy| ≤ n</mark></b>The loop ends within the first n symbols.</div>
    <div><b><mark>|y| ≥ 1</mark></b>The loop reads at least one symbol.</div>
    <div><b><mark>xy<sup class="pl-power">q</sup>z ∈ L</mark></b>Every integer q ≥ 0 works for this split.</div></div>`
}

export function caseRow(q) {
  const [label, expansion] = cases[q]
  return `<div class="pl-case"><b>Case ${q+1} · q = ${q}</b>
    <span>xy<sup class="pl-power">${q}</sup>z = ${expansion}</span><strong>⇒ x${'y'.repeat(q)}z ∈ L</strong>${label}</div>`
}

export function pumpingProof() {
  return `<div class="pl-sheet">
    <section><h3>1. Statement</h3>
    <p>If L is regular, there exists a pumping length n ≥ 1. Every w ∈ L with <mark>|w| ≥ n</mark> can be written as w = xyz, where x, y, z ∈ Σ* and all three conditions hold.</p>
    ${conditions()}</section>
    <section><h3>2. Proof</h3>
    <p><b>Step 1.</b> Suppose L is regular. Let M = (Q, Σ, δ, q₀, F) be a DFA accepting L. Choose n = |Q|, the number of states.</p>
    <p><b>Step 2.</b> Take any w = a₁a₂…aₘ ∈ L with m ≥ n. Write qᵢ for the state after i symbols. We start at q₀ and finish at qₘ ∈ F. If no such word exists, the statement holds automatically.</p>
    <p><b>Step 3.</b> Count the start and the next n visits. There are n + 1 visits to only n possible states. By the <b>pigeonhole principle</b>, some state occurs twice.</p>
    <div class="pl-line">q₀ → q₁ → … → qₙ &nbsp; ⇒ &nbsp; qᵢ = qⱼ for some <mark>0 ≤ i &lt; j ≤ n</mark></div>
    ${loopDiagram('pl-exam',1,false)}
    <p><b>Step 4.</b> Cut the word at these two visits. The upper path reads y and returns to the same state. Dashes stand for omitted transitions. A loop can be as short as one arrow.</p></section>
    <section><h3>3. Divide w into three parts</h3>
    ${parts()}
    <div class="pl-line">x = a₁…aᵢ &nbsp; · &nbsp; y = aᵢ₊₁…aⱼ &nbsp; · &nbsp; z = aⱼ₊₁…aₘ</div>
    <p>The second cut is at j, so <mark>|xy| = j ≤ n</mark>. The cuts are different, so <mark>|y| = j − i ≥ 1</mark>. Either x or z may be empty.</p></section>
    <section><h3>4. Pump y exactly q times</h3>
    <div class="pl-cases">${cases.map((_,q)=>caseRow(q)).join('')}</div>
    <p><b>General case.</b> After x we are at qᵢ. Zero copies of y leave us there. Each further copy returns us there again. Reading z therefore always leads to qₘ ∈ F.</p>
    <div class="pl-line">δ̂(qᵢ, y<sup class="pl-power">q</sup>) = qᵢ &nbsp; ⇒ &nbsp; δ̂(q₀, xy<sup class="pl-power">q</sup>z) = qₘ ∈ F</div>
    <p><b>Conclusion.</b> The same split satisfies <mark>xy<sup class="pl-power">q</sup>z ∈ L</mark> for every integer q ≥ 0. Hence the pumping lemma holds for every regular language.</p></section>
    <section><h3>Applications of the pumping lemma</h3>
      <ol><li>Prove that a given language is not regular.</li>
      <li>Check whether a DFA accepts infinitely many words. If an n-state DFA accepts a word of length at least n, its nonempty loop can be repeated indefinitely. Otherwise its language is finite.</li></ol>
    </section>
    ${example}
  </div>`
}

export function equalProof() {
  return `<div class="pl-sheet">${example}</div>`
}

// The four-letter example uses the same engine as the adjustable walkthrough.
export function mountCases(host) {
  const play = host.querySelector('#plPlay')
  if (!play) return
  const problem = applications.find(item => item.id === 'equal')
  const order = [1, 0, 2, 3]
  const controls = host.querySelectorAll('[data-q]')
  let timer
  let index = 0
  function show(q) {
    const { a, b, c, ok } = pumpWord(problem, 4, 3, 1, q)
    const tiles = (word, kind) => [...word].map(ch => `<span class="${kind}">${ch}</span>`).join('')
    host.querySelector('#plTape').innerHTML = tiles(a, '') + (q ? tiles(b.repeat(q), 'copy') : tiles('ε', 'zero')) + tiles(c, '')
    host.querySelector('#plResult').textContent = `${a.length + q * b.length} a’s ${ok ? '=' : '≠'} ${c.length} b’s → ${ok ? 'in L' : 'outside L'}`
    controls.forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.q) === q))
    host.querySelectorAll('[data-case]').forEach(card => card.classList.toggle('active', Number(card.dataset.case) === q))
  }
  function stop() {
    clearInterval(timer)
    timer = undefined
    play.textContent = '▶ Play cases'
  }
  controls.forEach(button => {
    button.onclick = () => {
      stop()
      index = order.indexOf(Number(button.dataset.q))
      show(order[index])
    }
  })
  play.onclick = () => {
    if (timer) return stop()
    if (index === order.length - 1) index = 0
    show(order[index])
    play.textContent = 'Ⅱ Pause'
    timer = setInterval(() => {
      show(order[++index])
      if (index === order.length - 1) stop()
    }, 2200)
  }
  show(order[0])
  return stop
}
