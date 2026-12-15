import { describe, expect, it } from 'vitest'
import * as M from '../src/utils/circleMath'
import { formatNumber, parseNumberInput, roundTo, texPiMultiple, toFraction } from '../src/utils/formatNumber'

describe('circleMath formulas', () => {
  it('relates radius and diameter', () => {
    expect(M.calculateDiameter(7)).toBe(14)
    expect(M.calculateRadiusFromDiameter(14)).toBe(7)
  })
  it('computes circumference both ways and with 3.14', () => {
    expect(M.calculateCircumferenceFromRadius(5)).toBeCloseTo(31.415926, 5)
    expect(M.calculateCircumferenceFromDiameter(10)).toBeCloseTo(31.415926, 5)
    expect(M.calculateCircumferenceFromRadius(5, M.PI_314)).toBeCloseTo(31.4, 10)
  })
  it('computes area both ways', () => {
    expect(M.calculateAreaFromRadius(7, M.PI_314)).toBeCloseTo(153.86, 10)
    expect(M.calculateAreaFromDiameter(14, M.PI_314)).toBeCloseTo(153.86, 10)
  })
  it('inverts circumference and area', () => {
    expect(M.calculateRadiusFromCircumference(2 * Math.PI * 3)).toBeCloseTo(3, 12)
    expect(M.calculateDiameterFromCircumference(Math.PI * 8)).toBeCloseTo(8, 12)
    expect(M.calculateRadiusFromArea(Math.PI * 49)).toBeCloseTo(7, 12)
    expect(M.calculateDiameterFromArea(Math.PI * 49)).toBeCloseTo(14, 12)
  })
  it('computes arc length and sector area', () => {
    expect(M.calculateArcLength(6, 60)).toBeCloseTo(2 * Math.PI, 12)
    expect(M.calculateSectorArea(6, 60)).toBeCloseTo(6 * Math.PI, 12)
    expect(M.calculateArcLength(6, 360)).toBeCloseTo(M.calculateCircumferenceFromRadius(6), 12)
    expect(M.calculateSectorArea(6, 360)).toBeCloseTo(M.calculateAreaFromRadius(6), 12)
  })
  it('recovers central angles', () => {
    expect(M.calculateCentralAngleFromArcLength(6, 2 * Math.PI)).toBeCloseTo(60, 10)
    expect(M.calculateCentralAngleFromSectorArea(6, 6 * Math.PI)).toBeCloseTo(60, 10)
    expect(M.calculateInscribedAngle(100)).toBe(50)
  })
  it('computes chord length', () => {
    expect(M.calculateChordLength(5, 180)).toBeCloseTo(10, 12)
    expect(M.calculateChordLength(5, 60)).toBeCloseTo(5, 12)
  })
})

describe('circleMath validation', () => {
  const bad = [0, -1, NaN, Infinity, 2e9]
  it.each(bad)('rejects radius %s', (v) => {
    expect(() => M.calculateCircumferenceFromRadius(v)).toThrow(M.CircleMathError)
    expect(() => M.calculateRadiusFromArea(v)).toThrow(M.CircleMathError)
  })
  it('rejects bad angles', () => {
    expect(() => M.calculateArcLength(5, 0)).toThrow(M.CircleMathError)
    expect(() => M.calculateArcLength(5, 361)).toThrow(M.CircleMathError)
    expect(() => M.calculateInscribedAngle(360)).toThrow(M.CircleMathError)
  })
  it('rejects arcs and sectors bigger than the circle', () => {
    expect(() => M.calculateCentralAngleFromArcLength(1, 7)).toThrow(/เส้นรอบวง/)
    expect(() => M.calculateCentralAngleFromSectorArea(1, 4)).toThrow(/พื้นที่/)
  })
  it('rejects a zero pi (no division by zero)', () => {
    expect(() => M.calculateRadiusFromCircumference(10, 0)).toThrow(M.CircleMathError)
  })
})

describe('formatNumber', () => {
  it('rounds and trims', () => {
    expect(formatNumber(31.415926)).toBe('31.42')
    expect(formatNumber(10)).toBe('10')
    expect(formatNumber(1234.5, 2)).toBe('1,234.5')
    expect(roundTo(1.005, 2)).toBe(1.01)
    expect(roundTo(-0.0001, 2)).toBe(0)
  })
  it('finds fractions', () => {
    expect(toFraction(5 / 6)).toEqual({ num: 5, den: 6 })
    expect(toFraction(Math.PI)).toBeNull()
    expect(texPiMultiple(1)).toBe('\\pi')
    expect(texPiMultiple(10)).toBe('10\\pi')
    expect(texPiMultiple(5 / 6)).toBe('\\frac{5}{6}\\pi')
  })
  it('parses inputs strictly', () => {
    expect(parseNumberInput(' 1,234.5 ')).toBe(1234.5)
    expect(parseNumberInput('.5')).toBe(0.5)
    expect(parseNumberInput('')).toBeNull()
    expect(parseNumberInput('abc')).toBeNull()
    expect(parseNumberInput('5cm')).toBeNull()
    expect(parseNumberInput('1e3')).toBe(1000)
  })
})
