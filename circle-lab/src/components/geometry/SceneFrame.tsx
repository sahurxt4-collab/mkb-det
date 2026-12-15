import { Move3d, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react'
import { lazy, Suspense, useRef, type ReactNode } from 'react'
import { IconButton } from '../ui/Button'
import type { CircleSceneProps, SceneHandle } from './CircleScene'

const CircleScene = lazy(() => import('./CircleScene').then((m) => ({ default: m.CircleScene })))

/** The 3D scene plus its floating camera controls and an optional overlay (legend, hints). */
export function SceneFrame({ overlay, className = '', ...props }: Omit<CircleSceneProps, 'handleRef'> & { overlay?: ReactNode }) {
  const handle = useRef<SceneHandle | null>(null)
  return (
    <div className={`relative overflow-hidden bg-ink-950 ${className}`}>
      <Suspense fallback={<SceneFallback />}>
        <CircleScene {...props} handleRef={handle} />
      </Suspense>
      <div className="pointer-events-none absolute left-4 top-4 hidden items-center gap-2 text-[11px] text-fog-500 sm:flex">
        <Move3d size={14} strokeWidth={1.5} />
        ลากเพื่อหมุน · เลื่อนลูกกลิ้ง/บีบนิ้วเพื่อซูม · คลิกขวาเพื่อเลื่อน
      </div>
      {overlay}
      <div className="absolute bottom-4 right-4 flex flex-col gap-2">
        <IconButton label="ซูมเข้า" onClick={() => handle.current?.zoom(0.8)}>
          <ZoomIn size={16} strokeWidth={1.7} />
        </IconButton>
        <IconButton label="ซูมออก" onClick={() => handle.current?.zoom(1.25)}>
          <ZoomOut size={16} strokeWidth={1.7} />
        </IconButton>
        <IconButton label="รีเซ็ตมุมมอง" onClick={() => handle.current?.resetView()}>
          <RotateCcw size={16} strokeWidth={1.7} />
        </IconButton>
      </div>
    </div>
  )
}

function SceneFallback() {
  return (
    <div className="grid h-full w-full place-items-center">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-accent" aria-label="กำลังโหลดฉาก 3 มิติ" />
    </div>
  )
}
