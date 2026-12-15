/** Pure helpers that map circle values to world-space geometry (no React, unit-testable). */

export type Vec3 = [number, number, number]

/** Height of the disc top surface; every flat element sits just above it. */
export const DISC_HEIGHT = 0.06
/** World units per user unit in the playground (fixed scale: grid cell = 1 unit). */
export const FIXED_SCALE = 0.35
/** World radius used when a scene must fit arbitrary values (calculator). */
export const FIT_RADIUS = 2.4

/** A "nice" grid step (1, 2, 5 × 10ⁿ) giving roughly 3–8 cells per radius. */
export function niceStep(radius: number): number {
  const raw = radius / 5
  const exp = Math.floor(Math.log10(raw))
  const base = raw / 10 ** exp
  const nice = base < 1.5 ? 1 : base < 3.5 ? 2 : base < 7.5 ? 5 : 10
  return nice * 10 ** exp
}

export interface WorldScale {
  /** world units per user unit */
  k: number
  /** grid cell size in world units */
  cell: number
  /** grid cell size in user units */
  cellUnits: number
}

export function worldScale(radius: number, mode: 'fixed' | 'fit'): WorldScale {
  if (mode === 'fixed') return { k: FIXED_SCALE, cell: FIXED_SCALE, cellUnits: 1 }
  const k = FIT_RADIUS / radius
  const cellUnits = niceStep(radius)
  return { k, cell: cellUnits * k, cellUnits }
}

/**
 * Point on the circle at `deg` degrees, counter-clockwise seen from above (+y).
 * The circle lies in the XZ plane; screen "up" is −z.
 */
export function circlePoint(R: number, deg: number, y = DISC_HEIGHT): Vec3 {
  const a = (deg * Math.PI) / 180
  return [R * Math.cos(a), y, -R * Math.sin(a)]
}

export function arcPoints(R: number, fromDeg: number, toDeg: number, y = DISC_HEIGHT, segments = 96): Vec3[] {
  const n = Math.max(2, Math.ceil((segments * Math.abs(toDeg - fromDeg)) / 360) + 1)
  return Array.from({ length: n }, (_, i) => circlePoint(R, fromDeg + ((toDeg - fromDeg) * i) / (n - 1), y))
}

/**
 * The circumference "unrolled" into a straight segment of the same length.
 * u = 0 is the circle, u = 1 the straight line; in between the curve keeps its
 * length exactly (constant curvature (1-u)/R), anchored at the front point (0, y, R).
 * `s` is arc length measured from the anchor, in [-πR, πR].
 */
export function unrolledPoint(R: number, u: number, s: number, y = DISC_HEIGHT, forward = 0): Vec3 {
  const kappa = (1 - u) / R
  const x = kappa < 1e-6 ? s : Math.sin(kappa * s) / kappa
  const inward = kappa < 1e-6 ? (kappa * s * s) / 2 : (1 - Math.cos(kappa * s)) / kappa
  return [x, y, R - inward + forward * u]
}

export function unrolledCurve(R: number, u: number, y = DISC_HEIGHT, forward = 0, segments = 160): Vec3[] {
  const half = Math.PI * R
  return Array.from({ length: segments + 1 }, (_, i) => unrolledPoint(R, u, -half + (2 * half * i) / segments, y, forward))
}

export function polylineLength(points: Vec3[]): number {
  let total = 0
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1]!, points[i]!]
    total += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  }
  return total
}
