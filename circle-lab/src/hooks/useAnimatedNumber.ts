import { useEffect, useRef, useState } from 'react'

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3

/**
 * Eases a displayed number toward `target` over a fixed duration (time-based, so a slow
 * device finishes on time instead of crawling). Always settles exactly on `target`.
 */
export function useAnimatedNumber(target: number, durationMs = 260): number {
  const [value, setValue] = useState(target)
  const valueRef = useRef(target)
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const from = valueRef.current
    if (reduce || !Number.isFinite(from) || from === target) {
      valueRef.current = target
      setValue(target)
      return
    }
    let raf = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs)
      valueRef.current = t >= 1 ? target : from + (target - from) * easeOutCubic(t)
      setValue(valueRef.current)
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, durationMs])
  return value
}
