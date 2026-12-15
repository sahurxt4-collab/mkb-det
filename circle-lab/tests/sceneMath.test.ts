import { describe, expect, it } from 'vitest'
import { arcPoints, circlePoint, niceStep, polylineLength, unrolledCurve, worldScale } from '../src/components/geometry/sceneMath'

describe('scene geometry', () => {
  it('places points counter-clockwise in the XZ plane', () => {
    const p = circlePoint(2, 90, 0)
    expect(p[0]).toBeCloseTo(0, 12)
    expect(p[2]).toBeCloseTo(-2, 12)
  })
  it('arc polyline length matches the arc length formula', () => {
    expect(polylineLength(arcPoints(3, 0, 120, 0, 2000))).toBeCloseTo((120 / 360) * 2 * Math.PI * 3, 3)
  })
  it('the unrolled circumference keeps its length at every stage', () => {
    for (const u of [0, 0.3, 0.7, 1]) {
      expect(polylineLength(unrolledCurve(2, u, 0, 0, 4000))).toBeCloseTo(2 * Math.PI * 2, 3)
    }
    const line = unrolledCurve(2, 1, 0)
    expect(line[0]![0]).toBeCloseTo(-2 * Math.PI, 9)
    expect(line[line.length - 1]![0]).toBeCloseTo(2 * Math.PI, 9)
  })
  it('picks readable grid steps', () => {
    expect(niceStep(5)).toBe(1)
    expect(niceStep(50)).toBe(10)
    expect(niceStep(0.3)).toBeCloseTo(0.05, 12)
    const s = worldScale(100, 'fit')
    expect(s.k * 100).toBeCloseTo(2.4, 12)
  })
})
