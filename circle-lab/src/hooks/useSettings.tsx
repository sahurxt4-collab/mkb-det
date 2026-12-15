import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { LengthUnit, PiMode } from '../types/circle'

export interface Settings {
  piMode: PiMode
  decimals: number
  unit: LengthUnit
}

interface SettingsContextValue extends Settings {
  setPiMode: (mode: PiMode) => void
  setDecimals: (decimals: number) => void
  setUnit: (unit: LengthUnit) => void
}

const DEFAULTS: Settings = { piMode: 'exact', decimals: 2, unit: 'cm' }
const STORAGE_KEY = 'circle-lab:settings'

function load(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULTS
    const parsed = JSON.parse(raw) as Partial<Settings>
    return {
      piMode: parsed.piMode === 'approx314' || parsed.piMode === 'mathPi' || parsed.piMode === 'exact' ? parsed.piMode : DEFAULTS.piMode,
      decimals: typeof parsed.decimals === 'number' && parsed.decimals >= 0 && parsed.decimals <= 6 ? parsed.decimals : DEFAULTS.decimals,
      unit: parsed.unit === 'mm' || parsed.unit === 'cm' || parsed.unit === 'm' || parsed.unit === 'unit' ? parsed.unit : DEFAULTS.unit,
    }
  } catch {
    return DEFAULTS
  }
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    } catch {
      /* private mode: settings simply do not persist */
    }
  }, [settings])
  const value = useMemo<SettingsContextValue>(
    () => ({
      ...settings,
      setPiMode: (piMode) => setSettings((s) => ({ ...s, piMode })),
      setDecimals: (decimals) => setSettings((s) => ({ ...s, decimals })),
      setUnit: (unit) => setSettings((s) => ({ ...s, unit })),
    }),
    [settings],
  )
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
