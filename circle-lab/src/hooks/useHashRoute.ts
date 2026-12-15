import { useCallback, useEffect, useState } from 'react'

export type RouteId = 'playground' | 'calculator' | 'formulas' | 'practice'
const ROUTES: RouteId[] = ['playground', 'calculator', 'formulas', 'practice']

function read(): RouteId {
  const id = window.location.hash.replace(/^#\/?/, '').split('?')[0] as RouteId
  return ROUTES.includes(id) ? id : 'playground'
}

/** Minimal hash router: #playground, #calculator, #formulas, #practice (legacy #/name also read). */
export function useHashRoute(): [RouteId, (id: RouteId) => void] {
  const [route, setRoute] = useState<RouteId>(read)
  useEffect(() => {
    const onHash = () => setRoute(read())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const navigate = useCallback((id: RouteId) => {
    if (read() !== id) window.location.hash = id
    window.scrollTo({ top: 0 })
  }, [])
  return [route, navigate]
}
