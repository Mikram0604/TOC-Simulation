// Editable ε-NFA engine. No browser or React dependencies.
export type Edge = { from: string; on: string; to: string }
export type Machine = {
  states: string[]
  alphabet: string[]
  start: string
  finals: string[]
  edges: Edge[]
}
export type Frame = { prefix: string; active: string[]; via: number[]; read: string; moved: string[] }
export const ENTRY = 'ε'
export const limits = { states: 8, edges: 32, symbols: 6, input: 48, moves: 2000 }
const unique = (xs: string[]) => Array.from(new Set(xs))
const statePattern = /^[a-zA-Z][a-zA-Z0-9_]{0,4}$/
export function validState(s: string) {
  return statePattern.test(s)
}
export function check(m: Machine, draft = false): void {
  if (
    !m.states.length ||
    m.states.length > limits.states ||
    m.states.some((s) => !validState(s)) ||
    unique(m.states).length !== m.states.length
  )
    throw Error(
      'Use 1–8 distinct states, for example q0 and q1. Use up to 5 letters, digits or underscores, starting with a letter.',
    )
  if (
    !m.alphabet.length ||
    m.alphabet.length > limits.symbols ||
    m.alphabet.some((c) => !/^[a-zA-Z0-9]$/.test(c)) ||
    unique(m.alphabet).length !== m.alphabet.length
  )
    throw Error('Use 1–6 distinct letters or digits for the alphabet. Leave ε out.')
  if (!m.states.includes(m.start)) throw Error('One start state is required.')
  if (m.finals.some((s) => !m.states.includes(s)) || unique(m.finals).length !== m.finals.length)
    throw Error('Check the final states against the list of states.')
  if (m.edges.length > limits.edges) throw Error('This preview supports 32 arrows.')
  const seen = new Set<string>()
  m.edges.forEach(({ from, on, to }, i) => {
    if (!m.states.includes(from) || !m.states.includes(to))
      throw Error(`Check the endpoints of arrow ${i + 1}.`)
    if (!(draft && on === '?') && on !== ENTRY && !m.alphabet.includes(on))
      throw Error(`Check the label on arrow ${i + 1}. Use a symbol in the alphabet or ε.`)
    const key = JSON.stringify([from, on, to])
    if (seen.has(key)) throw Error(`Arrow ${i + 1} repeats an earlier rule.`)
    seen.add(key)
  })
}
export function normalizeWord(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed || trimmed === ENTRY || /^(?:eps|epsilon)$/i.test(trimmed)) return ''
  return trimmed
}
export function parse(text: string): Machine {
  if (text.length > 4096) throw Error('Use a transition list of at most 4,096 characters.')
  const m: Machine = { states: [], alphabet: [], start: '', finals: [], edges: [] }
  const fields = new Set<string>()
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim()
    if (!line || line.startsWith('#')) return
    if (line.includes(',') && /(?:^,|,$|,,)/.test(line.replace(/\s+/g, '')))
      throw Error(`Check the commas on line ${i + 1}.`)
    const [key, ...a] = line.split(/[\s,]+/)
    if (['states', 'start', 'final', 'alphabet'].includes(key)) {
      if (fields.has(key)) throw Error(`Duplicate ${key} line on line ${i + 1}.`)
      fields.add(key)
      if (key === 'start' && a.length === 1) m.start = a[0]
      else if (key === 'states') m.states = a
      else if (key === 'final') m.finals = a
      else if (key === 'alphabet') m.alphabet = a
      else throw Error('Specify exactly one start state.')
    } else if (a.length === 2) m.edges.push({ from: key, on: a[0] === 'eps' ? ENTRY : a[0], to: a[1] })
    else throw Error(`Line ${i + 1} needs a field or a rule such as q0 a q1.`)
  })
  if (fields.size !== 4) throw Error('Include states, alphabet, start and final on separate lines.')
  check(m, true)
  return m
}
export function serialize(m: Machine): string {
  return [
    'states ' + m.states.join(' '),
    'alphabet ' + m.alphabet.join(' '),
    'start ' + m.start,
    ('final ' + m.finals.join(' ')).trim(),
    ...m.edges.map((e) => [e.from, e.on, e.to].join(' ')),
  ].join('\n')
}
export function run(m: Machine, word: string, maximum = limits.moves) {
  check(m)
  if (!Number.isInteger(maximum) || maximum < 0)
    throw Error('Step limit must be a non-negative integer.')
  if (word.length > limits.input) throw Error('Enter up to 48 symbols.')
  for (let i = 0; i < word.length; i++)
    if (!m.alphabet.includes(word[i]))
      throw Error(`Check symbol ${i + 1}. Allowed symbols are ${m.alphabet.join(', ')}.`)
  const rows = new Map<string, number[]>()
  m.edges.forEach((e, i) => {
    const k = e.from + '|' + e.on
    if (!rows.has(k)) rows.set(k, [])
    rows.get(k)!.push(i)
  })
  const frames: Frame[] = []
  let active = [m.start],
    count = 0
  for (let i = 0; i <= word.length; i++) {
    const read = word[i - 1] || '',
      via: number[] = [],
      next = new Set<string>()
    const visit = (s: string, c: string) => {
      for (const id of rows.get(s + '|' + c) || []) {
        if (++count > maximum) return false
        next.add(m.edges[id].to)
        via.push(id)
      }
      return true
    }
    if (!i) next.add(m.start)
    else
      for (const state of active)
        if (!visit(state, read)) return { frames, outcome: 'step_limit' as const }
    const moved = Array.from(next)
    // Iterating a Set visits newly inserted states once, even on epsilon cycles.
    for (const state of next) if (!visit(state, ENTRY)) return { frames, outcome: 'step_limit' as const }
    active = Array.from(next)
    frames.push({ prefix: word.slice(0, i), read, active, via, moved })
  }
  return {
    frames,
    outcome: active.some((q) => m.finals.includes(q)) ? ('accepted' as const) : ('rejected' as const),
  }
}
