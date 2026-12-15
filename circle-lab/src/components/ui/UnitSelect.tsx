import { ChevronDown } from 'lucide-react'
import { useSettings } from '../../hooks/useSettings'
import type { LengthUnit } from '../../types/circle'
import { UNIT_OPTIONS } from '../../utils/units'

export function UnitSelect() {
  const { unit, setUnit } = useSettings()
  return (
    <label className="relative inline-flex items-center">
      <span className="sr-only">หน่วยความยาว</span>
      <select
        value={unit}
        onChange={(e) => setUnit(e.target.value as LengthUnit)}
        className="appearance-none rounded-xl border border-white/[0.07] bg-ink-850 py-1.5 pl-3 pr-8 text-xs font-medium text-fog-100 outline-none focus:border-accent"
      >
        {UNIT_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-fog-400" />
    </label>
  )
}
