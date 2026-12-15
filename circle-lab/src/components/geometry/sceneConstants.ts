import type { ElementVisibility } from '../../types/circle'

export const COLORS = {
  circumference: '#4d8dff',
  radius: '#ffffff',
  diameter: '#9fb0c8',
  disc: '#1d4fa8',
  sector: '#f2b84b',
  arc: '#f2b84b',
  angle: '#f2b84b',
  chord: '#c9ced6',
  inscribed: '#4fd1a5',
  tangent: '#c9ced6',
  center: '#ffffff',
} as const

export const ALL_VISIBLE: ElementVisibility = {
  center: true,
  radius: true,
  diameter: true,
  circumference: true,
  area: true,
  sector: true,
  arc: true,
  angle: true,
  chord: false,
  inscribed: false,
  tangent: false,
}
