interface SwitchProps {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  swatch?: string
  disabled?: boolean
}

export function Switch({ checked, onChange, label, swatch, disabled }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm text-fog-300 transition-colors hover:bg-white/[0.03] disabled:opacity-40"
    >
      {swatch && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: swatch, opacity: checked ? 1 : 0.35 }} />}
      <span className={`flex-1 transition-colors ${checked ? 'text-fog-100' : ''}`}>{label}</span>
      <span className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? 'bg-accent' : 'bg-ink-600'}`}>
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`} />
      </span>
    </button>
  )
}
