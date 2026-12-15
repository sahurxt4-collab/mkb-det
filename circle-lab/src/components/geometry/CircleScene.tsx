import { Grid, Line, OrbitControls } from '@react-three/drei'
import { Canvas, useThree } from '@react-three/fiber'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { ElementVisibility, GeometryElement } from '../../types/circle'
import { COLORS } from './sceneConstants'
import { LabelLayer, LabelProjector, buildLabelSpecs, UNROLL_FORWARD, type LabelRegistry } from './SceneLabels'
import { DISC_HEIGHT, arcPoints, circlePoint, unrolledCurve, unrolledPoint, worldScale, type Vec3 } from './sceneMath'

export type SceneLabels = Partial<Record<GeometryElement | 'unroll', ReactNode>>

export interface SceneHandle {
  resetView: () => void
  zoom: (factor: number) => void
}

export interface CircleSceneProps {
  /** Radius in the user's units. */
  radius: number
  /** Central angle in degrees, or null for no sector. */
  angle: number | null
  visible: ElementVisibility
  highlight?: GeometryElement[] | null
  labels?: SceneLabels
  showLabels?: boolean
  showGrid?: boolean
  /** 0 = circle, 1 = circumference unrolled into a straight line. */
  unroll?: number
  scaleMode?: 'fixed' | 'fit'
  handleRef?: MutableRefObject<SceneHandle | null>
  /** World radius the default camera frames (the visible "stage"). */
  frameRadius?: number
  className?: string
}

const DIM = 0.16

export function CircleScene({
  radius,
  angle,
  visible,
  highlight,
  labels = {},
  showLabels = true,
  showGrid = true,
  unroll = 0,
  scaleMode = 'fixed',
  handleRef,
  frameRadius = 2.6,
  className = '',
}: CircleSceneProps) {
  const registry = useRef<LabelRegistry>(new Map())
  const specs = useMemo(
    () => (showLabels ? buildLabelSpecs({ radius, angle, visible, highlight, labels, unroll, scaleMode }) : []),
    [showLabels, radius, angle, visible, highlight, labels, unroll, scaleMode],
  )
  return (
    <div className={`relative h-full w-full touch-none ${className}`}>
      <Canvas
        shadows="percentage"
        frameloop="demand"
        dpr={[1, 1.75]}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 5, 7], fov: 38, near: 0.1, far: 200 }}
        aria-label="ภาพวงกลมสามมิติแบบโต้ตอบได้"
      >
        <color attach="background" args={['#08090b']} />
        <fog attach="fog" args={['#08090b', 16, 38]} />
        <ambientLight intensity={0.55} />
        <directionalLight
          position={[4, 9, 5]}
          intensity={1.6}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
          shadow-bias={-0.0005}
        />
        <pointLight position={[-5, 3, -4]} intensity={8} color="#4d8dff" distance={20} />
        <SceneContent
          radius={radius}
          angle={angle}
          visible={visible}
          highlight={highlight}
          showGrid={showGrid}
          unroll={unroll}
          scaleMode={scaleMode}
        />
        <Controls handleRef={handleRef} frameRadius={frameRadius} />
        <LabelProjector registry={registry} specs={specs} />
      </Canvas>
      <LabelLayer registry={registry} specs={specs} />
    </div>
  )
}

/** Camera elevation above the ground plane for the default view. */
const VIEW_ELEVATION = THREE.MathUtils.degToRad(36)

/** Distance at which a flat circle of world radius `radius` fills the viewport with a margin. */
export function frameDistance(radius: number, vfovDeg: number, aspect: number): number {
  const vHalf = THREE.MathUtils.degToRad(vfovDeg) / 2
  const hHalf = Math.atan(Math.tan(vHalf) * aspect)
  const margin = 1.18
  // Horizontal extent is the full diameter; vertical is foreshortened by the elevation.
  const byWidth = radius / Math.tan(hHalf)
  const byHeight = (radius * Math.sin(VIEW_ELEVATION) + 0.4) / Math.tan(vHalf)
  return Math.max(byWidth, byHeight) * margin
}

function Controls({ handleRef, frameRadius }: { handleRef?: MutableRefObject<SceneHandle | null>; frameRadius: number }) {
  const controls = useRef<OrbitControlsImpl>(null)
  const { camera, invalidate, size } = useThree()
  const aspect = size.width / Math.max(1, size.height)

  const frame = useCallback(() => {
    const c = controls.current
    const cam = camera as THREE.PerspectiveCamera
    const dist = frameDistance(frameRadius, cam.fov, aspect)
    cam.position.set(0, Math.sin(VIEW_ELEVATION) * dist, Math.cos(VIEW_ELEVATION) * dist)
    if (c) {
      c.target.set(0, 0, 0)
      c.update()
    } else {
      cam.lookAt(0, 0, 0)
    }
    invalidate()
  }, [camera, frameRadius, aspect, invalidate])

  // Frame on mount and whenever the panel's aspect ratio changes (rotation, resize).
  useLayoutEffect(() => {
    frame()
  }, [frame])

  useEffect(() => {
    if (!handleRef) return
    handleRef.current = {
      resetView: frame,
      zoom: (factor: number) => {
        const c = controls.current
        if (!c) return
        const offset = camera.position.clone().sub(c.target)
        const dist = THREE.MathUtils.clamp(offset.length() * factor, c.minDistance, c.maxDistance)
        camera.position.copy(c.target).add(offset.setLength(dist))
        c.update()
        invalidate()
      },
    }
    return () => {
      handleRef.current = null
    }
  }, [handleRef, camera, invalidate, frame])
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.08}
      minDistance={2.5}
      maxDistance={28}
      maxPolarAngle={Math.PI / 2 - 0.06}
      target={[0, 0, 0]}
    />
  )
}

interface ContentProps extends Required<Pick<CircleSceneProps, 'radius' | 'angle' | 'visible' | 'showGrid' | 'unroll' | 'scaleMode'>> {
  highlight?: GeometryElement[] | null
}

function SceneContent({ radius, angle, visible, highlight, showGrid, unroll, scaleMode }: ContentProps) {
  const scale = worldScale(radius, scaleMode)
  const R = Math.max(1e-3, radius * scale.k)
  const h = DISC_HEIGHT
  const theta = angle === null ? null : Math.min(360, Math.max(0.0001, angle))
  const focus = highlight && highlight.length > 0 ? new Set(highlight) : null
  const op = (el: GeometryElement) => (focus && !focus.has(el) ? DIM : 1)
  const on = (el: GeometryElement) => visible[el]
  
  const unrolling = unroll > 0.001

  // Precomputed points
  const A = circlePoint(R, 0, h + 0.004)
  const B = theta === null ? A : circlePoint(R, theta, h + 0.004)
  const arc = useMemo(() => (theta === null ? [] : arcPoints(R, 0, theta, h + 0.008)), [R, theta, h])
  const markerR = Math.min(R * 0.32, 0.7)
  const marker = useMemo(() => (theta === null ? [] : arcPoints(markerR, 0, theta, h + 0.01, 64)), [markerR, theta, h])
  const inscribedOk = theta !== null && theta < 359.5
  const P = inscribedOk ? circlePoint(R, theta / 2 + 180, h + 0.004) : A

  return (
    <group>
      {/* Ground: shadow catcher + grid + axes */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.001} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <shadowMaterial transparent opacity={0.35} />
      </mesh>
      {showGrid && (
        <>
          <Grid
            position={[0, -0.002, 0]}
            args={[40, 40]}
            cellSize={scale.cell}
            sectionSize={scale.cell * 5}
            cellThickness={0.6}
            sectionThickness={1}
            cellColor="#20262f"
            sectionColor="#334057"
            fadeDistance={26}
            fadeStrength={1.5}
            infiniteGrid
          />
          <Line points={[[-14, 0, 0], [14, 0, 0]]} color="#2b3442" lineWidth={1} />
          <Line points={[[0, 0, -14], [0, 0, 14]]} color="#2b3442" lineWidth={1} />
        </>
      )}

      {/* Disc (area) */}
      {on('area') && (
        <mesh position-y={h / 2} castShadow>
          <cylinderGeometry args={[R, R, h, 128, 1]} />
          <meshPhysicalMaterial
            color={focus?.has('area') ? COLORS.disc : '#121a2a'}
            emissive={COLORS.disc}
            emissiveIntensity={focus?.has('area') ? 0.5 : 0.07}
            roughness={0.35}
            metalness={0.1}
            transparent
            opacity={focus?.has('area') ? 0.8 : op('area') === 1 ? 0.82 : 0.5}
            depthWrite={false}
          />
        </mesh>
      )}

      {/* Circumference: ring, or the unrolled curve */}
      {on('circumference') && !unrolling && (
        <mesh position-y={h} rotation-x={Math.PI / 2}>
          <torusGeometry args={[R, Math.max(0.018, Math.min(0.04, R * 0.012)), 12, 192]} />
          <meshStandardMaterial color={COLORS.circumference} emissive={COLORS.circumference} emissiveIntensity={1.4} toneMapped={false} transparent opacity={op('circumference')} />
        </mesh>
      )}
      {on('circumference') && unrolling && <Unrolled R={R} u={unroll} />}

      {/* Sector */}
      {theta !== null && on('sector') && (
        <mesh rotation-x={-Math.PI / 2} position-y={h + 0.003}>
          <circleGeometry args={[R, 128, 0, (theta * Math.PI) / 180]} />
          <meshBasicMaterial color={COLORS.sector} transparent opacity={(focus?.has('sector') ? 0.5 : 0.3) * op('sector')} side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      )}

      {/* Arc */}
      {theta !== null && on('arc') && arc.length > 1 && (
        <Line points={arc} color={COLORS.arc} lineWidth={focus?.has('arc') ? 6 : 4} transparent opacity={op('arc')} />
      )}

      {/* Central angle marker */}
      {theta !== null && on('angle') && marker.length > 1 && (
        <>
          <Line points={marker} color={COLORS.angle} lineWidth={2} transparent opacity={op('angle')} />
          <Line points={[[0, h + 0.01, 0], B]} color={COLORS.angle} lineWidth={1.5} transparent opacity={0.8 * op('angle')} />
        </>
      )}

      {/* Chord AB */}
      {theta !== null && on('chord') && theta < 359.5 && (
        <Line points={[A, B]} color={COLORS.chord} lineWidth={2} dashed dashSize={0.12} gapSize={0.07} transparent opacity={op('chord')} />
      )}

      {/* Inscribed angle APB */}
      {inscribedOk && on('inscribed') && (
        <>
          <Line points={[A, P, B]} color={COLORS.inscribed} lineWidth={focus?.has('inscribed') ? 3 : 2} transparent opacity={op('inscribed')} />
          <Dot position={P} color={COLORS.inscribed} opacity={op('inscribed')} />
        </>
      )}

      {/* Tangent at A, perpendicular to the radius */}
      {on('tangent') && (
        <>
          <Line points={[[R, h + 0.004, -R * 0.85], [R, h + 0.004, R * 0.85]]} color={COLORS.tangent} lineWidth={2} transparent opacity={op('tangent')} />
          <Line
            points={[[R - 0.18, h + 0.006, 0], [R - 0.18, h + 0.006, -0.18], [R, h + 0.006, -0.18]]}
            color={COLORS.tangent}
            lineWidth={1.5}
            transparent
            opacity={op('tangent')}
          />
        </>
      )}

      {/* Diameter */}
      {on('diameter') && (
        <>
          <Line
            points={[circlePoint(R, 90, h + 0.006), circlePoint(R, 270, h + 0.006)]}
            color={COLORS.diameter}
            lineWidth={focus?.has('diameter') ? 4 : 2.5}
            dashed={!focus?.has('diameter')}
            dashSize={0.16}
            gapSize={0.08}
            transparent
            opacity={op('diameter')}
          />
          <Dot position={circlePoint(R, 90, h + 0.006)} color={COLORS.diameter} opacity={op('diameter')} small />
          <Dot position={circlePoint(R, 270, h + 0.006)} color={COLORS.diameter} opacity={op('diameter')} small />
        </>
      )}

      {/* Radius OA */}
      {on('radius') && (
        <>
          <Line points={[[0, h + 0.008, 0], A]} color={COLORS.radius} lineWidth={focus?.has('radius') ? 4.5 : 3} transparent opacity={op('radius')} />
          <Dot position={A} color={COLORS.radius} opacity={op('radius')} />
        </>
      )}


      {/* Center */}
      {on('center') && (
        <mesh position={[0, h + 0.02, 0]} castShadow>
          <sphereGeometry args={[0.065, 24, 16]} />
          <meshStandardMaterial color={COLORS.center} emissive="#ffffff" emissiveIntensity={0.6} transparent opacity={op('center')} />
        </mesh>
      )}
    </group>
  )
}

function Unrolled({ R, u }: { R: number; u: number }) {
  const h = DISC_HEIGHT
  const forward = UNROLL_FORWARD
  const curve = useMemo(() => unrolledCurve(R, u, h + 0.01, forward), [R, u, h, forward])
  const d = 2 * R
  const half = Math.PI * R
  const ticks = useMemo(() => {
    if (u < 0.98) return []
    return [0, 1, 2, 3].map((j) => ({ from: unrolledPoint(R, u, -half + j * d, h + 0.01, UNROLL_FORWARD) }))
  }, [R, u, d, half, h])
  return (
    <group>
      <Line points={curve} color={COLORS.circumference} lineWidth={4} />
      {ticks.map((t, i) => (
        <group key={i}>
          <Line points={[[t.from[0], t.from[1], t.from[2] - 0.12], [t.from[0], t.from[1], t.from[2] + 0.12]]} color="#ffffff" lineWidth={1.5} />
        </group>
      ))}
      {ticks.length > 0 && (
        <Line
          points={[[half, h + 0.01, R + forward - 0.12], [half, h + 0.01, R + forward + 0.12]]}
          color="#ffffff"
          lineWidth={1.5}
        />
      )}
    </group>
  )
}

function Dot({ position, color, opacity = 1, small = false }: { position: Vec3; color: string; opacity?: number; small?: boolean }) {
  return (
    <mesh position={position}>
      <sphereGeometry args={[small ? 0.035 : 0.05, 16, 12]} />
      <meshBasicMaterial color={color} transparent opacity={opacity} />
    </mesh>
  )
}
