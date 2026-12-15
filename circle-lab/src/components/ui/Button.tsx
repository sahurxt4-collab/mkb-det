import type { ButtonHTMLAttributes, ReactNode } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline'
  icon?: ReactNode
}

export function Button({ variant = 'outline', icon, className = '', children, ...rest }: ButtonProps) {
  const styles = {
    primary: 'bg-accent text-white hover:bg-[#3f7ff0] shadow-[0_0_0_1px_rgba(255,255,255,.08)_inset]',
    outline: 'border border-white/[0.09] text-fog-100 hover:bg-white/[0.04]',
    ghost: 'text-fog-300 hover:text-fog-100 hover:bg-white/[0.04]',
  }[variant]
  return (
    <button
      type="button"
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-xl px-3.5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40 ${styles} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  )
}

export function IconButton({ label, children, className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`grid h-9 w-9 place-items-center rounded-xl border border-white/[0.08] bg-ink-900/80 text-fog-300 backdrop-blur transition-colors hover:bg-ink-800 hover:text-white ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
