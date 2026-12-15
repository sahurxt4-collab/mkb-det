/**
 * Scene labels as plain DOM in the main React tree, positioned every rendered frame
 * by projecting 3D anchors through the camera. Cheaper than one React root per label
 * (drei <Html>) and safe to unmount at any time.
 */
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, type MutableRefObject, type ReactNode } from 'react'
import * as THREE from 'three'
import type { ElementVisibility, GeometryElement } from '../../types/circle'
import { COLORS } from './sceneConstants'
import { DISC_HEIGHT, circlePoint, unrolledPoint, worldScale, type Vec3 } from './sceneMath'

export const UNROLL_FORWARD = 0.9

export interface LabelSpec {
  id: string
  position: Vec3
  content: ReactNode
  variant: 'value' | 'point' | 'tick'
  dim?: boolean
  accent?: string
  align?: 'center' | 'right'
}

export type LabelRegistry = Map<string, HTMLDivElement>

interface BuildInput {
  radius: number
  angle: number | null
  visible: ElementVisibility
  highlight?: GeometryElement[] | null
  labels: Partial<Record<GeometryElement | 'unroll', ReactNode>>
  unroll: number
  scaleMode: 'fixed' | 'fit'
}

export function buildLabelSpecs({ radius, angle, visible, highlight, labels, unroll, scaleMode }: BuildInput): LabelSpec[] {
  const R = Math.max(1e-3, radius * worldScale(radius, scaleMode).k)
  const h = DISC_HEIGHT
  const theta = angle === null ? null : Math.min(360, Math.max(0.0001, angle))
  const focus = highlight && highlight.length > 0 ? new Set(highlight) : null
  const dim = (el: GeometryElement) => Boolean(focus && !focus.has(el))
  const on = (el: GeometryElement) => visible[el]
  const unrolling = unroll > 0.001
  const out: LabelSpec[] = []
  const value = (el: GeometryElement, position: Vec3, accent?: string, align: LabelSpec['align'] = 'center') => {
    const content = labels[el]
    if (content !== undefined && content !== null && on(el)) out.push({ id: el, position, content, variant: 'value', dim: dim(el), accent, align })
  }

  value('area', circlePoint(R * 0.55, 305, h + 0.02))
  if (!unrolling) value('circumference', circlePoint(R * 1.02, 225, h + 0.05), COLORS.circumference)
  value('radius', [R / 2, h + 0.05, 0.22])
  value('diameter', [-0.1, h + 0.05, -R * 0.6], COLORS.diameter, 'right')
  value('tangent', [R + 0.15, h + 0.05, R * 0.75])
  if (theta !== null) {
    const markerR = Math.min(R * 0.32, 0.7)
    value('sector', circlePoint(Math.max(R * 0.74, markerR + 0.75), theta / 2, h + 0.03), COLORS.sector)
    value('arc', circlePoint(R * 1.16, theta / 2, h + 0.06), COLORS.arc)
    value('angle', circlePoint(markerR + 0.22, theta / 2, h + 0.05), COLORS.angle)
    if (theta < 359.5) {
      const A = circlePoint(R, 0, h)
      const B = circlePoint(R, theta, h)
      value('chord', [(A[0] + B[0]) / 2, h + 0.05, (A[2] + B[2]) / 2])
      value('inscribed', circlePoint(R * 1.18, theta / 2 + 180, h + 0.05), COLORS.inscribed)
    }
  }

  // Point names
  const point = (id: string, position: Vec3) => out.push({ id: `pt-${id}`, position, content: id, variant: 'point' })
  if (on('center')) point('O', [-0.16, h, -0.16])
  if (on('radius') || on('arc') || on('sector') || on('tangent')) point('A', circlePoint(R + 0.22, -8, h))
  if (theta !== null && theta < 359.5 && (on('arc') || on('sector') || on('chord') || on('inscribed'))) point('B', circlePoint(R + 0.24, theta + 6, h))
  if (theta !== null && theta < 359.5 && on('inscribed')) point('P', circlePoint(R + 0.24, theta / 2 + 180, h))

  // Unrolled circumference: d, d, d, 0.14d measured along the straight line
  if (on('circumference') && unroll > 0.98) {
    const d = 2 * R
    const half = Math.PI * R
    for (let j = 0; j < 4; j++) {
      const s0 = -half + j * d
      const s1 = Math.min(half, s0 + d)
      const mid = unrolledPoint(R, unroll, (s0 + s1) / 2, h + 0.01, UNROLL_FORWARD)
      out.push({ id: `tick-${j}`, position: [mid[0], mid[1], mid[2] + 0.32], content: j < 3 ? 'd' : '0.14d', variant: 'tick' })
    }
    if (labels.unroll) out.push({ id: 'unroll', position: [0, h + 0.05, R + UNROLL_FORWARD + 0.85], content: labels.unroll, variant: 'value', accent: COLORS.circumference })
  }
  return out
}

/** DOM side: one absolutely positioned element per label; transforms are written by the projector. */
export function LabelLayer({ registry, specs }: { registry: MutableRefObject<LabelRegistry>; specs: LabelSpec[] }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {specs.map((s) => (
        <div
          key={s.id}
          ref={(el) => {
            if (el) registry.current.set(s.id, el)
            else registry.current.delete(s.id)
          }}
          className="absolute left-0 top-0 will-change-transform"
          style={{ visibility: 'hidden' }}
          data-align={s.align ?? 'center'}
        >
          {s.variant === 'point' ? (
            <span className="font-mono text-xs italic text-fog-400">{s.content}</span>
          ) : (
            <span
              className="scene-label"
              style={{
                opacity: s.dim ? 0.3 : 1,
                borderColor: s.accent ? `${s.accent}55` : undefined,
                ...(s.variant === 'tick' ? { padding: '3px 6px', fontSize: 11 } : {}),
              }}
            >
              {s.content}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

/** Canvas side: projects every label anchor on each rendered frame. */
export function LabelProjector({ registry, specs }: { registry: MutableRefObject<LabelRegistry>; specs: LabelSpec[] }) {
  const { camera, size, invalidate } = useThree()
  const v = useMemo(() => new THREE.Vector3(), [])
  useEffect(() => {
    invalidate()
  }, [specs, size, invalidate])
  useFrame(() => {
    for (const s of specs) {
      const el = registry.current.get(s.id)
      if (!el) continue
      v.set(s.position[0], s.position[1], s.position[2]).project(camera)
      if (v.z > 1 || v.z < -1) {
        el.style.visibility = 'hidden'
        continue
      }
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      const shift = el.dataset.align === 'right' ? 'translate(-100%, -50%)' : 'translate(-50%, -50%)'
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) ${shift}`
      el.style.visibility = 'visible'
    }
  })
  return null
}
