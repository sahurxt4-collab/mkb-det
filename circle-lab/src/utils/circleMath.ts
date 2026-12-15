/**
 * Centralised circle mathematics.
 *
 * Every function validates its inputs and throws CircleMathError (with a Thai,
 * user-facing message) instead of silently returning NaN / Infinity.
 * `pi` defaults to Math.PI; pass PI_314 for the classroom 3.14 approximation.
 */
import type { CircleMetrics, PiMode, SectorMetrics } from '../types/circle'

export const PI_314 = 3.14
export const FULL_TURN = 360
/** Inputs above this are rejected: they are not meaningful for school problems and lose precision. */
export const MAX_INPUT = 1e9

export class CircleMathError extends Error {
  readonly field: string
  constructor(field: string, message: string) {
    super(message)
    this.name = 'CircleMathError'
    this.field = field
  }
}

export function piValue(mode: PiMode): number {
  return mode === 'approx314' ? PI_314 : Math.PI
}

function assertFinite(value: number, field: string): void {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new CircleMathError(field, 'กรุณากรอกตัวเลขที่ถูกต้อง')
  }
}

/** Lengths, areas and π itself must be strictly positive and within a sane range. */
export function assertPositive(value: number, field: string): void {
  assertFinite(value, field)
  if (value <= 0) throw new CircleMathError(field, 'ค่าต้องมากกว่า 0')
  if (value > MAX_INPUT) throw new CircleMathError(field, 'ค่ามากเกินไป (ไม่เกิน 1,000,000,000)')
}

/** A central angle is in degrees, 0 < θ ≤ 360. */
export function assertCentralAngle(degrees: number, field = 'angle'): void {
  assertFinite(degrees, field)
  if (degrees <= 0) throw new CircleMathError(field, 'มุมต้องมากกว่า 0°')
  if (degrees > FULL_TURN) throw new CircleMathError(field, 'มุมที่จุดศูนย์กลางต้องไม่เกิน 360°')
}

function checkPi(pi: number): void {
  assertPositive(pi, 'pi')
}

export const degToRad = (degrees: number): number => (degrees * Math.PI) / 180

// ---------------------------------------------------------------- radius / diameter

export function calculateDiameter(radius: number): number {
  assertPositive(radius, 'radius')
  return 2 * radius
}

export function calculateRadiusFromDiameter(diameter: number): number {
  assertPositive(diameter, 'diameter')
  return diameter / 2
}

// ---------------------------------------------------------------- circumference

export function calculateCircumferenceFromRadius(radius: number, pi = Math.PI): number {
  assertPositive(radius, 'radius')
  checkPi(pi)
  return 2 * pi * radius
}

export function calculateCircumferenceFromDiameter(diameter: number, pi = Math.PI): number {
  assertPositive(diameter, 'diameter')
  checkPi(pi)
  return pi * diameter
}

export function calculateRadiusFromCircumference(circumference: number, pi = Math.PI): number {
  assertPositive(circumference, 'circumference')
  checkPi(pi)
  return circumference / (2 * pi)
}

export function calculateDiameterFromCircumference(circumference: number, pi = Math.PI): number {
  assertPositive(circumference, 'circumference')
  checkPi(pi)
  return circumference / pi
}

// ---------------------------------------------------------------- area

export function calculateAreaFromRadius(radius: number, pi = Math.PI): number {
  assertPositive(radius, 'radius')
  checkPi(pi)
  return pi * radius * radius
}

export function calculateAreaFromDiameter(diameter: number, pi = Math.PI): number {
  assertPositive(diameter, 'diameter')
  checkPi(pi)
  const r = diameter / 2
  return pi * r * r
}

export function calculateRadiusFromArea(area: number, pi = Math.PI): number {
  assertPositive(area, 'area')
  checkPi(pi)
  // area > 0 and pi > 0 are guaranteed above, so the square root is always real.
  return Math.sqrt(area / pi)
}

export function calculateDiameterFromArea(area: number, pi = Math.PI): number {
  return 2 * calculateRadiusFromArea(area, pi)
}

// ---------------------------------------------------------------- arcs and sectors

/** L = (θ / 360) × 2πr */
export function calculateArcLength(radius: number, angleDegrees: number, pi = Math.PI): number {
  assertPositive(radius, 'radius')
  assertCentralAngle(angleDegrees)
  checkPi(pi)
  return (angleDegrees / FULL_TURN) * 2 * pi * radius
}

/** Sector area = (θ / 360) × πr² */
export function calculateSectorArea(radius: number, angleDegrees: number, pi = Math.PI): number {
  assertPositive(radius, 'radius')
  assertCentralAngle(angleDegrees)
  checkPi(pi)
  return (angleDegrees / FULL_TURN) * pi * radius * radius
}

/** θ = (L / 2πr) × 360. An arc longer than the whole circumference is rejected. */
export function calculateCentralAngleFromArcLength(radius: number, arcLength: number, pi = Math.PI): number {
  assertPositive(radius, 'radius')
  assertPositive(arcLength, 'arcLength')
  checkPi(pi)
  const theta = (arcLength / (2 * pi * radius)) * FULL_TURN
  if (theta > FULL_TURN * (1 + 1e-9)) {
    throw new CircleMathError('arcLength', 'ความยาวส่วนโค้งยาวกว่าเส้นรอบวงทั้งวง (มุมจะเกิน 360°)')
  }
  return Math.min(theta, FULL_TURN)
}

/** θ = (S / πr²) × 360. A sector larger than the whole circle is rejected. */
export function calculateCentralAngleFromSectorArea(radius: number, sectorArea: number, pi = Math.PI): number {
  assertPositive(radius, 'radius')
  assertPositive(sectorArea, 'sectorArea')
  checkPi(pi)
  const theta = (sectorArea / (pi * radius * radius)) * FULL_TURN
  if (theta > FULL_TURN * (1 + 1e-9)) {
    throw new CircleMathError('sectorArea', 'พื้นที่เซกเตอร์มากกว่าพื้นที่วงกลมทั้งวง (มุมจะเกิน 360°)')
  }
  return Math.min(theta, FULL_TURN)
}

/** Inscribed angle theorem: an inscribed angle is half the central angle on the same arc. */
export function calculateInscribedAngle(centralAngleDegrees: number): number {
  assertCentralAngle(centralAngleDegrees, 'centralAngle')
  if (centralAngleDegrees >= FULL_TURN) {
    throw new CircleMathError('centralAngle', 'มุมในส่วนโค้งต้องรองรับส่วนโค้งที่น้อยกว่าทั้งวง (มุมที่จุดศูนย์กลาง < 360°)')
  }
  return centralAngleDegrees / 2
}

/** Chord subtending a central angle θ: c = 2r·sin(θ/2). */
export function calculateChordLength(radius: number, angleDegrees: number): number {
  assertPositive(radius, 'radius')
  assertCentralAngle(angleDegrees)
  return 2 * radius * Math.sin(degToRad(angleDegrees) / 2)
}

// ---------------------------------------------------------------- aggregates

export function getCircleMetrics(radius: number, pi = Math.PI): CircleMetrics {
  return {
    radius,
    diameter: calculateDiameter(radius),
    circumference: calculateCircumferenceFromRadius(radius, pi),
    area: calculateAreaFromRadius(radius, pi),
  }
}

export function getSectorMetrics(radius: number, angleDegrees: number, pi = Math.PI): SectorMetrics {
  return {
    angle: angleDegrees,
    arcLength: calculateArcLength(radius, angleDegrees, pi),
    sectorArea: calculateSectorArea(radius, angleDegrees, pi),
    chordLength: calculateChordLength(radius, angleDegrees),
    inscribedAngle: angleDegrees < FULL_TURN ? angleDegrees / 2 : NaN,
  }
}
