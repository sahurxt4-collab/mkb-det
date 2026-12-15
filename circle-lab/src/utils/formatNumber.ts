/** Number formatting for UI text and for LaTeX. */

/** Round half away from zero to `decimals` places, avoiding binary artefacts such as 1.005 → 1.00. */
export function roundTo(value: number, decimals: number): number {
  if (!Number.isFinite(value)) return value
  const factor = 10 ** decimals
  const rounded = Math.sign(value) * Math.round(Math.abs(value) * factor + Number.EPSILON * factor) / factor
  return Object.is(rounded, -0) ? 0 : rounded
}

/** Rounded, grouped, trailing zeros trimmed: 31.4159 → "31.42", 10 → "10", 1234.5 → "1,234.5". */
export function formatNumber(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  return roundTo(value, decimals).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  })
}

/** Same as formatNumber but safe inside LaTeX (commas must be braced to avoid extra spacing). */
export function texNumber(value: number, decimals = 4): string {
  return formatNumber(value, decimals).replace(/,/g, '{,}')
}

/** True when rounding to `decimals` changed the value, i.e. the shown number is an approximation. */
export function isRounded(value: number, decimals: number): boolean {
  return Math.abs(roundTo(value, decimals) - value) > 1e-12 * Math.max(1, Math.abs(value))
}

export interface Fraction {
  num: number
  den: number
}

/** Best rational approximation with denominator ≤ maxDen, or null if none is exact to 1e-9. */
export function toFraction(value: number, maxDen = 360): Fraction | null {
  if (!Number.isFinite(value)) return null
  const sign = value < 0 ? -1 : 1
  const x = Math.abs(value)
  let [h0, h1, k0, k1] = [0, 1, 1, 0]
  let b = x
  for (let i = 0; i < 32; i++) {
    const a = Math.floor(b)
    ;[h0, h1] = [h1, a * h1 + h0]
    ;[k0, k1] = [k1, a * k1 + k0]
    if (k1 > maxDen) break
    if (Math.abs(x - h1 / k1) < 1e-9 * Math.max(1, x)) return { num: sign * h1, den: k1 }
    const frac = b - a
    if (frac < 1e-12) break
    b = 1 / frac
  }
  return null
}

/**
 * A coefficient for an exact expression: integers stay integers, simple rationals become
 * \frac{n}{d}, everything else falls back to a rounded decimal.
 */
export function texCoefficient(value: number, decimals = 4): string {
  const f = toFraction(value, 100)
  if (f && f.den === 1) return texNumber(f.num, 0)
  if (f && Math.abs(f.num) < 100000) return `${f.num < 0 ? '-' : ''}\\frac{${Math.abs(f.num)}}{${f.den}}`
  return texNumber(value, decimals)
}

/** k·π as LaTeX: 1 → "\pi", 10 → "10\pi", 5/6 → "\frac{5}{6}\pi". */
export function texPiMultiple(coef: number, decimals = 4): string {
  if (Math.abs(coef - 1) < 1e-12) return '\\pi'
  return `${texCoefficient(coef, decimals)}\\pi`
}

/** k/π as LaTeX: "\frac{15}{\pi}". */
export function texOverPi(coef: number, decimals = 4): string {
  const f = toFraction(coef, 100)
  if (f && f.den !== 1) return `\\frac{${f.num}}{${f.den}\\pi}`
  return `\\frac{${texCoefficient(coef, decimals)}}{\\pi}`
}

/** Parse user text into a number. Accepts "1,234.5", leading/trailing spaces. */
export function parseNumberInput(text: string): number | null {
  const cleaned = text.trim().replace(/,/g, '')
  if (cleaned === '' || !/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(cleaned)) return null
  const n = Number(cleaned)
  return Number.isFinite(n) ? n : null
}
