import type { ReactNode } from 'react'

export function PageHeader({ index, eyebrow, title, children }: { index: string; eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-5">
      <p className="eyebrow mb-2">
        <span className="text-accent">{index}</span> — {eyebrow}
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-[28px]">{title}</h1>
      {children && <div className="mt-2 text-sm leading-relaxed text-fog-400">{children}</div>}
    </div>
  )
}
