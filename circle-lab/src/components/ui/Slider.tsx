import { useId } from 'react'

interface SliderProps {
  label: string
  symbol?: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  format?: (value: number) => string
  suffix?: string
}

export function Slider({ label, symbol, value, min, max, step, onChange, format, suffix }: SliderProps) {
  const id = useId()
  const fill = ((value - min) / (max - min)) * 100
  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm text-fog-300">
          {label}
          {symbol && <span className="ml-1.5 font-mono text-fog-500">{symbol}</span>}
        </label>
        <span className="num text-sm text-fog-100">
          {format ? format(value) : value}
          {suffix && <span className="ml-1 text-fog-400">{suffix}</span>}
        </span>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ['--fill' as string]: `${fill}%` }}
      />
    </div>
  )
}
