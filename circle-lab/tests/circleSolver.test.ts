import { describe, expect, it } from 'vitest'
import { MODES, solve, type SolveOptions } from '../src/utils/circleSolver'

const exact: SolveOptions = { piMode: 'exact', decimals: 2, piMultiple: {} }
const p314: SolveOptions = { piMode: 'approx314', decimals: 2, piMultiple: {} }
const mathPi: SolveOptions = { piMode: 'mathPi', decimals: 2, piMultiple: {} }

function ok(r: ReturnType<typeof solve>) {
  if (!r.ok) throw new Error(JSON.stringify(r.errors))
  return r.solution
}

describe('solver', () => {
  it('C from r: exact and 3.14', () => {
    const e = ok(solve('circumferenceFromRadius', { radius: 5 }, exact))
    expect(e.exactTex).toBe('10\\pi')
    expect(e.answerTex).toBe('10\\pi \\approx 31.42')
    expect(e.value).toBeCloseTo(31.4159, 4)
    const d = ok(solve('circumferenceFromRadius', { radius: 5 }, p314))
    expect(d.value).toBeCloseTo(31.4, 10)
    expect(d.answerTex).toBe('31.4')
    expect(d.steps.some((s) => s.tex.includes('3.14'))).toBe(true)
  })
  it('A from d', () => {
    const s = ok(solve('areaFromDiameter', { diameter: 14 }, p314))
    expect(s.value).toBeCloseTo(153.86, 10)
    expect(ok(solve('areaFromDiameter', { diameter: 14 }, exact)).exactTex).toBe('49\\pi')
  })
  it('r from C entered as a multiple of pi cancels pi', () => {
    const s = ok(solve('radiusFromCircumference', { circumference: 10 }, { ...exact, piMultiple: { circumference: true } }))
    expect(s.exactTex).toBe('5')
    expect(s.value).toBeCloseTo(5, 12)
    expect(s.visual.radius).toBeCloseTo(5, 12)
  })
  it('r from C as a plain number keeps pi in the denominator', () => {
    const s = ok(solve('radiusFromCircumference', { circumference: 31.4 }, exact))
    expect(s.exactTex).toBe('\\frac{157}{10\\pi}')
    expect(s.value).toBeCloseTo(31.4 / (2 * Math.PI), 12)
  })
  it('r and d from A', () => {
    expect(ok(solve('radiusFromArea', { area: 49 }, { ...exact, piMultiple: { area: true } })).exactTex).toBe('7')
    expect(ok(solve('diameterFromArea', { area: 49 }, { ...exact, piMultiple: { area: true } })).exactTex).toBe('14')
    expect(ok(solve('radiusFromArea', { area: 2 }, { ...exact, piMultiple: { area: true } })).exactTex).toBe('\\sqrt{2}')
    expect(ok(solve('diameterFromArea', { area: 2 }, { ...exact, piMultiple: { area: true } })).exactTex).toBe('2\\sqrt{2}')
    expect(ok(solve('radiusFromArea', { area: 153.86 }, p314)).value).toBeCloseTo(7, 10)
  })
  it('arc length and sector area', () => {
    expect(ok(solve('arcLength', { radius: 6, angle: 60 }, exact)).exactTex).toBe('2\\pi')
    expect(ok(solve('sectorArea', { radius: 6, angle: 60 }, exact)).exactTex).toBe('6\\pi')
    expect(ok(solve('arcLength', { radius: 3, angle: 50 }, exact)).exactTex).toBe('\\frac{5}{6}\\pi')
    expect(ok(solve('sectorArea', { radius: 10, angle: 90 }, p314)).value).toBeCloseTo(78.5, 10)
  })
  it('central angle from arc and sector, both input styles', () => {
    expect(ok(solve('angleFromArcLength', { radius: 6, arcLength: 2 }, { ...exact, piMultiple: { arcLength: true } })).value).toBeCloseTo(60, 10)
    expect(ok(solve('angleFromSectorArea', { radius: 6, sectorArea: 6 }, { ...exact, piMultiple: { sectorArea: true } })).value).toBeCloseTo(60, 10)
    expect(ok(solve('angleFromArcLength', { radius: 10, arcLength: 15.7 }, p314)).value).toBeCloseTo(90, 10)
    expect(ok(solve('angleFromArcLength', { radius: 10, arcLength: 5 * Math.PI }, mathPi)).value).toBeCloseTo(90, 10)
  })
  it('inscribed angle', () => {
    expect(ok(solve('inscribedAngle', { angle: 100 }, exact)).value).toBe(50)
  })
  it('converts pi-multiple inputs in decimal mode', () => {
    const s = ok(solve('radiusFromCircumference', { circumference: 10 }, { ...p314, piMultiple: { circumference: true } }))
    expect(s.value).toBeCloseTo(5, 10)
    expect(s.steps.some((st) => st.title.includes('แปลง'))).toBe(true)
  })
})

describe('solver validation', () => {
  it('reports missing and invalid fields per input', () => {
    const r = solve('arcLength', { radius: null, angle: 400 }, exact)
    expect(r.ok).toBe(false)
    if (!r.ok) {
      expect(r.errors.radius).toBeDefined()
      expect(r.errors.angle).toMatch(/360/)
    }
  })
  it('rejects an arc longer than the circumference', () => {
    const r = solve('angleFromArcLength', { radius: 1, arcLength: 100 }, exact)
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.errors.arcLength).toMatch(/เส้นรอบวง/)
  })
  it('rejects a 360 degree inscribed angle', () => {
    expect(solve('inscribedAngle', { angle: 360 }, exact).ok).toBe(false)
  })
  it('every mode solves its placeholder example in every pi mode', () => {
    for (const mode of MODES) {
      for (const opts of [exact, p314, mathPi]) {
        const raw = Object.fromEntries(mode.inputs.map((i) => [i.key, Number(i.placeholder)]))
        const s = ok(solve(mode.id, raw, opts))
        expect(Number.isFinite(s.value)).toBe(true)
        expect(s.steps.length).toBeGreaterThan(1)
      }
    }
  })
})
