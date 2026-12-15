import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense } from 'react'
import { AppShell } from '../components/layout/AppShell'
import { useHashRoute, type RouteId } from '../hooks/useHashRoute'
import { SettingsProvider } from '../hooks/useSettings'

const pages: Record<RouteId, React.LazyExoticComponent<() => React.JSX.Element>> = {
  playground: lazy(() => import('../features/playground/PlaygroundPage')),
  calculator: lazy(() => import('../features/calculator/CalculatorPage')),
  formulas: lazy(() => import('../features/formulas/FormulaExplorerPage')),
  practice: lazy(() => import('../features/practice/PracticePage')),
}

export function App() {
  const [route, navigate] = useHashRoute()
  const Page = pages[route]
  return (
    <SettingsProvider>
      <AppShell route={route} onNavigate={navigate}>
        <AnimatePresence mode="wait">
          <motion.div
            key={route}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22, ease: [0.2, 0.7, 0.2, 1] }}
          >
            <Suspense fallback={<div className="h-[60vh]" />}>
              <Page />
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </SettingsProvider>
  )
}
