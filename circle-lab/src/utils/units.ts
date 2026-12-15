import type { LengthUnit } from '../types/circle'

export const UNIT_LABELS: Record<LengthUnit, string> = {
  mm: 'มม.',
  cm: 'ซม.',
  m: 'ม.',
  unit: 'หน่วย',
}

export const UNIT_OPTIONS: { value: LengthUnit; label: string }[] = [
  { value: 'cm', label: 'เซนติเมตร (ซม.)' },
  { value: 'mm', label: 'มิลลิเมตร (มม.)' },
  { value: 'm', label: 'เมตร (ม.)' },
  { value: 'unit', label: 'หน่วย' },
]

export function lengthUnit(unit: LengthUnit): string {
  return UNIT_LABELS[unit]
}

export function areaUnit(unit: LengthUnit): string {
  return unit === 'unit' ? 'ตารางหน่วย' : `ตร.${UNIT_LABELS[unit]}`
}
