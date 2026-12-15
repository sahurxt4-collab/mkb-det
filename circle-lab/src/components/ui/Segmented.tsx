import { motion } from 'framer-motion'
import { useId } from 'react'

interface SegmentedProps<T extends string | number> {
  value: T
  options: { value: T; label: string; title?: string }[]
  onChange: (value: T) => void
  size?: 'sm' | 'md'
  ariaLabel: string
}

export function Segmented<T extends string | number>({ value, options, onChange, size = 'md', ariaLabel }: SegmentedProps<T>) {
  const layoutId = useId()
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="inline-flex rounded-xl border border-white/[0.07] bg-ink-850 p-0.5">
      {options.map((o) => {
        const active = o.value === value
        return (
          <button
            key={String(o.value)}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.title}
            onClick={() => onChange(o.value)}
            className={`relative rounded-[10px] font-medium transition-colors ${size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm'} ${active ? 'text-white' : 'text-fog-400 hover:text-fog-100'}`}
          >
            {active && (
              <motion.span layoutId={layoutId} className="absolute inset-0 rounded-[10px] bg-ink-600" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
            )}
            <span className="relative">{o.label}</span>
          </button>
        )
      })}
    </div>
  )
}
