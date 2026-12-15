/** How π is treated in calculations and displayed results. */
export type PiMode = 'exact' | 'approx314' | 'mathPi'

export type LengthUnit = 'mm' | 'cm' | 'm' | 'unit'

export type QuantityKind = 'length' | 'area' | 'angle'

/** Geometry elements that the 3D scene can draw, toggle and highlight. */
export type GeometryElement =
  | 'center'
  | 'radius'
  | 'diameter'
  | 'circumference'
  | 'area'
  | 'sector'
  | 'arc'
  | 'angle'
  | 'chord'
  | 'inscribed'
  | 'tangent'

export type ElementVisibility = Record<GeometryElement, boolean>

export interface CircleMetrics {
  radius: number
  diameter: number
  circumference: number
  area: number
}

export interface SectorMetrics {
  angle: number
  arcLength: number
  sectorArea: number
  chordLength: number
  inscribedAngle: number
}
