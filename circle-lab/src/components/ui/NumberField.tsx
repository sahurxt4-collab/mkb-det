import { useId } from 'react'

interface NumberFieldProps {
  label: string
  symbol: string
  value: string
  onChange: (value: string) => void
  unit: string
  placeholder?: string
  error?: string
  /** Shows "π" after the input when the value is entered as a multiple of π. */
  piSuffix?: boolean
}

export function NumberField({ label, symbol, value, onChange, unit, placeholder, error, piSuffix }: NumberFieldProps) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline gap-2 text-sm text-fog-300">
        {label}
        <span className="font-mono text-fog-500">{symbol}</span>
      </label>
      <div
        className={`flex items-center rounded-xl border bg-ink-850 transition-colors focus-within:border-accent ${error ? 'border-danger/70' : 'border-white/[0.08]'}`}
      >
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-err` : undefined}
          className="num min-w-0 flex-1 bg-transparent px-3.5 py-2.5 text-lg text-white outline-none placeholder:text-fog-500/60"
        />
        {piSuffix && <span className="pr-1 font-mono text-lg text-accent-soft">π</span>}
        <span className="shrink-0 pr-3.5 text-sm text-fog-400">{unit}</span>
      </div>
      {error && (
        <p id={`${id}-err`} role="alert" className="mt-1.5 text-xs text-danger">
          {error}
        </p>
      )}
    </div>
  )
}
