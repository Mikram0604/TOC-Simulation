import { describe, expect, it } from 'vitest'
import { run, parse, serialize, normalizeWord } from '../nfa'

const source = ['states q0 q1 q2', 'alphabet 0 1', 'start q0', 'final q2', 'q0 ? q1', 'q1 1 q2'].join(
  '\n',
)

describe('Editable NFA', () => {
  it('keeps uncertain labels out of the solver', () => {
    expect(() => run(parse(source), '1')).toThrow(/label/)
    expect(run(parse(source.replace('?', '0')), '1').outcome).toBe('rejected')
    expect(run(parse(source.replace('?', 'eps')), '1').outcome).toBe('accepted')
  })
  it('takes the initial closure and follows free moves after a symbol', () => {
    const machine = parse(source.replace('?', 'ε') + '\nq1 ε q0\nq2 ε q0')
    const result = run(machine, '11')
    expect(result.frames[0].active).toEqual(['q0', 'q1'])
    expect(result.frames[1].active).toEqual(['q2', 'q0', 'q1'])
    expect(result.outcome).toBe('accepted')
    expect(run(machine, '').outcome).toBe('rejected')
    expect(run(machine, '11', 1).outcome).toBe('step_limit')
    expect(run(parse(serialize(machine)), '11')).toEqual(result)
  })
  it('works for an empty word and an empty set of final states', () => {
    const m = parse(source.replace('?', 'ε').replace('final q2', 'final q1'))
    expect(run(m, '').outcome).toBe('accepted')
    expect(run({ ...m, finals: [] }, '').outcome).toBe('rejected')
  })
  it('reports malformed and over-budget inputs separately from rejection', () => {
    expect(() => parse(source + '\nq0 1 q9')).toThrow(/endpoints/)
    expect(() => parse(source + '\nq1 1 q2')).toThrow(/repeat/)
    const m = parse(source.replace('?', '0'))
    expect(() => run(m, 'x')).toThrow(/symbol/)
    expect(() => run(m, '0'.repeat(49))).toThrow(/48/)
  })
  it('keeps all branches when a label has several legal destinations', () => {
    const m = parse(source.replace('?', '0') + '\nq0 0 q0\nq0 1 q0')
    expect(run(m, '001').outcome).toBe('accepted')
    expect(run(m, '011').outcome).toBe('rejected')
    expect(run(m, '001').frames[1].active).toEqual(['q1', 'q0'])
  })
  it('rejects duplicate headers, trailing commas, and negative step limits', () => {
    expect(() => parse('states final q0\nalphabet a\nstart final\nfinal q0\nfinal a q0')).toThrow(/Duplicate final/)
    expect(() => parse('states q0 q1\nalphabet a\nstart q0\nfinal q1\nstates q0 q1')).toThrow(/Duplicate states/)
    expect(() => parse('states q0, q1,\nalphabet a\nstart q0\nfinal q1')).toThrow(/commas/)
    const m = parse(source.replace('?', '0'))
    expect(() => run(m, '', -1)).toThrow(/non-negative/)
    expect(run(parse(source.replace('?', 'ε') + '\nq1 ε q0'), '', 0).outcome).toBe('step_limit')
    expect(normalizeWord(' ε ')).toBe('')
    expect(normalizeWord('EPS')).toBe('')
    expect(normalizeWord('Epsilon')).toBe('')
    expect(normalizeWord('101')).toBe('101')
  })
})
