import { RotateCcw, Spline } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ALL_VISIBLE, COLORS } from '../../components/geometry/sceneConstants'
import { SceneFrame } from '../../components/geometry/SceneFrame'
import { FIXED_SCALE } from '../../components/geometry/sceneMath'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { MetricRow } from '../../components/ui/MetricRow'
import { SettingsBar } from '../../components/ui/SettingsBar'
import { Slider } from '../../components/ui/Slider'
import { Switch } from '../../components/ui/Switch'
import { UnitSelect } from '../../components/ui/UnitSelect'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'
import { useSettings } from '../../hooks/useSettings'
import type { ElementVisibility, GeometryElement } from '../../types/circle'
import { formatNumber } from '../../utils/formatNumber'
import { liveCircle, liveSector } from '../../utils/liveFormulas'
import { areaUnit, lengthUnit } from '../../utils/units'

const DEFAULT_RADIUS = 5
const DEFAULT_ANGLE = 60

const TOGGLES: { el: GeometryElement; label: string; color: string }[] = [
  { el: 'center', label: 'จุดศูนย์กลาง O', color: COLORS.center },
  { el: 'radius', label: 'รัศมี r', color: COLORS.radius },
  { el: 'diameter', label: 'เส้นผ่านศูนย์กลาง d', color: COLORS.diameter },
  { el: 'circumference', label: 'เส้นรอบวง C', color: COLORS.circumference },
  { el: 'area', label: 'พื้นที่ A', color: '#3f74d6' },
  { el: 'sector', label: 'เซกเตอร์ S', color: COLORS.sector },
  { el: 'arc', label: 'ส่วนโค้ง L', color: COLORS.arc },
  { el: 'angle', label: 'มุมที่จุดศูนย์กลาง θ', color: COLORS.angle },
  { el: 'chord', label: 'คอร์ด AB', color: COLORS.chord },
  { el: 'inscribed', label: 'มุมในส่วนโค้ง α', color: COLORS.inscribed },
  { el: 'tangent', label: 'เส้นสัมผัสที่ A', color: COLORS.tangent },
]

export default function PlaygroundPage() {
  const { piMode, decimals, unit } = useSettings()
  const [radius, setRadius] = useState(DEFAULT_RADIUS)
  const [angle, setAngle] = useState(DEFAULT_ANGLE)
  const [visible, setVisible] = useState<ElementVisibility>(ALL_VISIBLE)
  const [showLabels, setShowLabels] = useState(true)
  const [showGrid, setShowGrid] = useState(true)
  const [unrolled, setUnrolled] = useState(false)
  const [hover, setHover] = useState<GeometryElement[] | null>(null)

  const animRadius = useAnimatedNumber(radius)
  const animAngle = useAnimatedNumber(angle)
  const unroll = useAnimatedNumber(unrolled ? 1 : 0, 1400)

  const lu = lengthUnit(unit)
  const au = areaUnit(unit)
  const circle = useMemo(() => liveCircle(radius, piMode, decimals), [radius, piMode, decimals])
  const sector = useMemo(() => liveSector(radius, angle, piMode, decimals), [radius, angle, piMode, decimals])

  const labels = {
    radius: <>r = {formatNumber(radius, decimals)} {lu}</>,
    diameter: <>d = {formatNumber(circle.metrics.diameter, decimals)} {lu}</>,
    circumference: <>C {circle.circumference.plain} {lu}</>,
    area: <>A {circle.area.plain} {au}</>,
    angle: <>θ = {formatNumber(angle, 1)}°</>,
    arc: <>L {sector.arcLength.plain}</>,
    sector: <>S {sector.sectorArea.plain}</>,
    inscribed: <>α = {formatNumber(angle / 2, 1)}°</>,
    chord: <>AB = {formatNumber(sector.metrics.chordLength, decimals)}</>,
    tangent: <>เส้นสัมผัส ⟂ OA</>,
    unroll: <>C = πd ≈ 3.14 × d = {formatNumber(circle.metrics.circumference, decimals)} {lu}</>,
  }

  const resetParams = () => {
    setRadius(DEFAULT_RADIUS)
    setAngle(DEFAULT_ANGLE)
    setVisible(ALL_VISIBLE)
    setShowLabels(true)
    setShowGrid(true)
    setUnrolled(false)
  }

  const hoverProps = (els: GeometryElement[]) => ({
    active: hover !== null && els.some((e) => hover.includes(e)),
    onHover: (h: boolean) => setHover(h ? els : null),
  })

  return (
    <div className="mx-auto grid max-w-[1680px] grid-cols-[minmax(0,1fr)] lg:h-[calc(100dvh-56px)] lg:grid-cols-[minmax(0,1fr)_440px]">
      <SceneFrame
        className="h-[52vh] min-h-[320px] border-b border-white/[0.06] lg:h-full lg:border-b-0 lg:border-r"
        radius={animRadius}
        angle={animAngle}
        visible={visible}
        highlight={hover ?? (unrolled ? ['circumference', 'diameter'] : null)}
        labels={labels}
        showLabels={showLabels}
        showGrid={showGrid}
        unroll={unroll}
        scaleMode="fixed"
        frameRadius={unrolled ? Math.max(2.5, Math.PI * radius * FIXED_SCALE * 1.05) : 2.5}
        overlay={
          <div className="pointer-events-none absolute left-4 top-4 sm:top-10">
            <p className="num text-[11px] text-fog-500">1 ช่องตาราง = 1 {lu}</p>
          </div>
        }
      />

      <aside className="px-4 py-6 sm:px-6 lg:overflow-y-auto" aria-label="แผงควบคุมและค่าที่คำนวณ">
        <PageHeader index="01" eyebrow="สนามทดลอง 3 มิติ" title="สำรวจวงกลม">
          ปรับรัศมีและมุม แล้วดูว่าทุกค่าเปลี่ยนไปพร้อมกันอย่างไร
        </PageHeader>

        <div className="mb-5 flex flex-wrap items-center gap-2">
          <SettingsBar />
          <UnitSelect />
        </div>

        <section className="panel space-y-4 p-4" aria-label="พารามิเตอร์">
          <Slider label="รัศมี" symbol="r" value={radius} min={0.5} max={10} step={0.1} onChange={setRadius} format={(v) => v.toFixed(1)} suffix={lu} />
          <Slider label="มุมที่จุดศูนย์กลาง" symbol="θ" value={angle} min={1} max={360} step={1} onChange={setAngle} suffix="°" />
          <div className="flex flex-wrap gap-2 pt-1">
            <Button variant={unrolled ? 'primary' : 'outline'} icon={<Spline size={15} />} onClick={() => setUnrolled((u) => !u)} aria-pressed={unrolled}>
              {unrolled ? 'ม้วนกลับเป็นวงกลม' : 'คลี่เส้นรอบวงออก'}
            </Button>
            <Button variant="ghost" icon={<RotateCcw size={15} />} onClick={resetParams}>
              รีเซ็ตค่า
            </Button>
          </div>
        </section>

        <section className="mt-6" aria-label="ค่าของวงกลม" aria-live="polite">
          <h2 className="eyebrow mb-2 px-1">วงกลม</h2>
          <div className="space-y-1">
            <MetricRow name="รัศมี" symbol="r" value={formatNumber(radius, decimals)} unit={lu} tex={circle.radius.tex} color={COLORS.radius} {...hoverProps(['radius'])} />
            <MetricRow name="เส้นผ่านศูนย์กลาง" symbol="d" value={formatNumber(circle.metrics.diameter, decimals)} unit={lu} tex={circle.diameter.tex} color={COLORS.diameter} {...hoverProps(['diameter'])} />
            <MetricRow name="เส้นรอบวง" symbol="C" value={formatNumber(circle.metrics.circumference, decimals)} unit={lu} tex={circle.circumference.tex} color={COLORS.circumference} {...hoverProps(['circumference'])} />
            <MetricRow name="พื้นที่" symbol="A" value={formatNumber(circle.metrics.area, decimals)} unit={au} tex={circle.area.tex} color="#3f74d6" {...hoverProps(['area'])} />
          </div>
        </section>

        <section className="mt-6" aria-label="ค่าของเซกเตอร์">
          <h2 className="eyebrow mb-2 px-1">มุม ส่วนโค้ง และเซกเตอร์</h2>
          <div className="space-y-1">
            <MetricRow name="ส่วนโค้ง" symbol="L" value={formatNumber(sector.metrics.arcLength, decimals)} unit={lu} tex={sector.arcLength.tex} color={COLORS.arc} {...hoverProps(['arc', 'angle'])} />
            <MetricRow name="พื้นที่เซกเตอร์" symbol="S" value={formatNumber(sector.metrics.sectorArea, decimals)} unit={au} tex={sector.sectorArea.tex} color={COLORS.sector} {...hoverProps(['sector', 'angle'])} />
            <MetricRow
              name="มุมในส่วนโค้ง"
              symbol="\alpha"
              value={angle < 360 ? `${formatNumber(angle / 2, 1)}°` : '—'}
              unit=""
              tex={sector.inscribed.tex}
              color={COLORS.inscribed}
              {...hoverProps(['inscribed', 'angle'])}
            />
          </div>
        </section>

        <section className="mt-6" aria-label="แสดง/ซ่อนองค์ประกอบ">
          <h2 className="eyebrow mb-2 px-1">แสดงองค์ประกอบ</h2>
          <div className="panel grid grid-cols-1 gap-0.5 p-2 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {TOGGLES.map((t) => (
              <Switch key={t.el} label={t.label} swatch={t.color} checked={visible[t.el]} onChange={(c) => setVisible((v) => ({ ...v, [t.el]: c }))} />
            ))}
            <Switch label="ป้ายกำกับค่า" checked={showLabels} onChange={setShowLabels} />
            <Switch label="ตารางพิกัด" checked={showGrid} onChange={setShowGrid} />
          </div>
        </section>

        <p className="mt-6 px-1 text-xs leading-relaxed text-fog-500">
          ทุกค่าคำนวณจากรัศมีที่เลือกทันที และรูปสามมิติวาดตามสเกลจริง — นับช่องตารางเพื่อตรวจสอบความยาวได้
        </p>
      </aside>
    </div>
  )
}
