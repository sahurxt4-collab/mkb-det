import { BookOpen, Calculator, ListChecks, Orbit } from 'lucide-react'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import type { RouteId } from '../../hooks/useHashRoute'

export const NAV: { id: RouteId; index: string; label: string; short: string; icon: typeof Orbit }[] = [
  { id: 'playground', index: '01', label: 'สนามทดลอง 3 มิติ', short: '3 มิติ', icon: Orbit },
  { id: 'calculator', index: '02', label: 'เครื่องคำนวณ', short: 'คำนวณ', icon: Calculator },
  { id: 'formulas', index: '03', label: 'สำรวจสูตร', short: 'สูตร', icon: BookOpen },
  { id: 'practice', index: '04', label: 'แบบฝึกหัด', short: 'ฝึกทำ', icon: ListChecks },
]

export function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <circle cx="16" cy="16" r="12" fill="none" stroke="#4d8dff" strokeWidth="2.2" />
      <path d="M16 16 L28 16" stroke="#fff" strokeWidth="1.6" />
      <path d="M16 16 L16 4 A12 12 0 0 1 28 16 Z" fill="#f2b84b" fillOpacity=".28" />
      <circle cx="16" cy="16" r="2" fill="#fff" />
    </svg>
  )
}

export function AppShell({ route, onNavigate, children }: { route: RouteId; onNavigate: (id: RouteId) => void; children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col">
      <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-ink-950/85 backdrop-blur-xl">
        <div className="mx-auto flex h-14 max-w-[1680px] items-center gap-6 px-4 sm:px-6">
          <a href="#/playground" className="flex items-center gap-2.5" aria-label="CIRCLE LAB หน้าแรก">
            <Logo />
            <span className="leading-none">
              <span className="block font-mono text-[13px] font-medium tracking-[0.22em] text-white">CIRCLE LAB</span>
              <span className="hidden text-[11px] text-fog-500 sm:block">เครื่องคำนวณวงกลม 3 มิติ · ม.3</span>
            </span>
          </a>
          <nav aria-label="เมนูหลัก" className="ml-auto hidden md:block">
            <ul className="flex items-center gap-1">
              {NAV.map((item) => {
                const active = item.id === route
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onNavigate(item.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm transition-colors ${active ? 'text-white' : 'text-fog-400 hover:text-fog-100'}`}
                    >
                      {active && (
                        <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-xl bg-white/[0.06]" transition={{ type: 'spring', stiffness: 500, damping: 40 }} />
                      )}
                      <span className={`relative font-mono text-[11px] ${active ? 'text-accent' : 'text-fog-500'}`}>{item.index}</span>
                      <span className="relative">{item.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </header>

      <main className="flex-1 pb-[calc(64px+env(safe-area-inset-bottom))] md:pb-0">{children}</main>

      {/* Mobile tab bar */}
      <nav aria-label="เมนูหลัก (มือถือ)" className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.07] bg-ink-950/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <ul className="grid grid-cols-4">
          {NAV.map((item) => {
            const active = item.id === route
            const Icon = item.icon
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] transition-colors ${active ? 'text-white' : 'text-fog-500'}`}
                >
                  <Icon size={20} strokeWidth={1.6} className={active ? 'text-accent' : ''} />
                  {item.short}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}
