import { motion } from 'framer-motion'
import { Tex } from './Tex'

interface MetricRowProps {
  name: string
  symbol: string
  value: string
  unit: string
  tex: string
  color: string
  active?: boolean
  onHover?: (hovering: boolean) => void
}

/** One live quantity: name, big value, and the full formula chain underneath. */
export function MetricRow({ name, symbol, value, unit, tex, color, active, onHover }: MetricRowProps) {
  return (
    <div
      className={`rounded-xl border px-4 py-3 transition-colors ${active ? 'border-white/[0.14] bg-white/[0.04]' : 'border-transparent'}`}
      onMouseEnter={() => onHover?.(true)}
      onMouseLeave={() => onHover?.(false)}
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="flex items-center gap-2 text-sm text-fog-300">
          <span className="h-2 w-2 rounded-full" style={{ background: color }} />
          {name}
          <Tex math={symbol} className="text-fog-500" />
        </span>
        <span className="num text-right text-xl font-medium text-white">
          <motion.span key={value} initial={{ opacity: 0.55 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            {value}
          </motion.span>
          {unit && <span className="ml-1.5 text-xs font-normal text-fog-400">{unit}</span>}
        </span>
      </div>
      <Tex block math={tex} className="mt-1.5 text-[13px] text-fog-400" />
    </div>
  )
}
