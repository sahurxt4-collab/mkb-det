/** Live formula chains (formula = substitution = result) for the playground and explorer. */
import type { PiMode } from '../types/circle'
import { FULL_TURN, getCircleMetrics, getSectorMetrics, piValue } from './circleMath'
import { formatNumber, isRounded, texCoefficient, texNumber, texPiMultiple, toFraction } from './formatNumber'

export interface LiveValue {
  symbol: string
  value: number
  /** Full chain, e.g. "C = 2\pi r = 2\pi(5) = 10\pi \approx 31.42". */
  tex: string
  /** Short plain-text label for the 3D scene, without unit. */
  plain: string
}

const n = (v: number) => texNumber(v, 4)

function plainPi(coef: number): string {
  if (Math.abs(coef - 1) < 1e-12) return 'π'
  const f = toFraction(coef, 100)
  if (f && f.den !== 1) return `${f.num}/${f.den}π`
  return `${formatNumber(coef, 4)}π`
}

function tail(coef: number, value: number, piMode: PiMode, dec: number) {
  const eq = isRounded(value, dec) ? '\\approx' : '='
  if (piMode === 'exact') {
    return { tex: `${texPiMultiple(coef)} \\approx ${texNumber(value, dec)}`, plain: `${plainPi(coef)} ≈ ${formatNumber(value, dec)}` }
  }
  return { tex: texNumber(value, dec), plain: `${eq === '=' ? '=' : '≈'} ${formatNumber(value, dec)}` }
}

function piSub(piMode: PiMode): string {
  return piMode === 'approx314' ? '(3.14)' : piMode === 'mathPi' ? '(3.14159\\ldots)' : '\\pi'
}

export function liveCircle(r: number, piMode: PiMode, dec: number) {
  const p = piValue(piMode)
  const m = getCircleMetrics(r, p)
  const ps = piSub(piMode)
  const res = (coef: number, value: number) => {
    const t = tail(coef, value, piMode, dec)
    return piMode === 'exact' ? { tex: `= ${t.tex}`, plain: `= ${t.plain}` } : { tex: `${isRounded(value, dec) ? '\\approx' : '='} ${t.tex}`, plain: t.plain }
  }
  const C = res(2 * r, m.circumference)
  const A = res(r * r, m.area)
  return {
    metrics: m,
    radius: { symbol: 'r', value: r, tex: `r = ${n(r)}`, plain: `= ${formatNumber(r, dec)}` } satisfies LiveValue,
    diameter: { symbol: 'd', value: m.diameter, tex: `d = 2r = 2(${n(r)}) = ${n(m.diameter)}`, plain: `= ${formatNumber(m.diameter, dec)}` } satisfies LiveValue,
    circumference: {
      symbol: 'C',
      value: m.circumference,
      tex: `C = 2\\pi r = 2${ps}(${n(r)}) ${C.tex}`,
      plain: C.plain,
    } satisfies LiveValue,
    area: {
      symbol: 'A',
      value: m.area,
      tex: `A = \\pi r^2 = ${ps}(${n(r)})^2 ${A.tex}`,
      plain: A.plain,
    } satisfies LiveValue,
  }
}

export function liveSector(r: number, theta: number, piMode: PiMode, dec: number) {
  const p = piValue(piMode)
  const s = getSectorMetrics(r, theta, p)
  const ps = piSub(piMode)
  const frac = texCoefficient(theta / FULL_TURN)
  const res = (coef: number, value: number) => {
    const t = tail(coef, value, piMode, dec)
    return piMode === 'exact' ? { tex: `= ${t.tex}`, plain: `= ${t.plain}` } : { tex: `${isRounded(value, dec) ? '\\approx' : '='} ${t.tex}`, plain: t.plain }
  }
  const L = res((theta / FULL_TURN) * 2 * r, s.arcLength)
  const S = res((theta / FULL_TURN) * r * r, s.sectorArea)
  const alphaOk = theta < FULL_TURN
  return {
    metrics: s,
    angle: { symbol: '\\theta', value: theta, tex: `\\theta = ${n(theta)}^\\circ = ${frac}\\text{ ของรอบวง}`, plain: `= ${formatNumber(theta, 1)}°` } satisfies LiveValue,
    arcLength: {
      symbol: 'L',
      value: s.arcLength,
      tex: `L = \\tfrac{\\theta}{360^\\circ} \\cdot 2\\pi r = ${frac} \\cdot 2${ps}(${n(r)}) ${L.tex}`,
      plain: L.plain,
    } satisfies LiveValue,
    sectorArea: {
      symbol: 'S',
      value: s.sectorArea,
      tex: `S = \\tfrac{\\theta}{360^\\circ} \\cdot \\pi r^2 = ${frac} \\cdot ${ps}(${n(r)})^2 ${S.tex}`,
      plain: S.plain,
    } satisfies LiveValue,
    inscribed: {
      symbol: '\\alpha',
      value: s.inscribedAngle,
      tex: alphaOk ? `\\alpha = \\tfrac{\\theta}{2} = \\tfrac{${n(theta)}^\\circ}{2} = ${n(theta / 2)}^\\circ` : '\\alpha \\text{ ไม่นิยามเมื่อ } \\theta = 360^\\circ',
      plain: alphaOk ? `= ${formatNumber(theta / 2, 1)}°` : '—',
    } satisfies LiveValue,
  }
}
