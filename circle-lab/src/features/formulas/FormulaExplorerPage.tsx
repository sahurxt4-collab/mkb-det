import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { ALL_VISIBLE } from '../../components/geometry/sceneConstants'
import { SceneFrame } from '../../components/geometry/SceneFrame'
import { PageHeader } from '../../components/layout/PageHeader'
import { SettingsBar } from '../../components/ui/SettingsBar'
import { Slider } from '../../components/ui/Slider'
import { Tex } from '../../components/ui/Tex'
import { FORMULAS, type FormulaEntry, type SampleKey } from '../../data/formulas'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'
import { useSettings } from '../../hooks/useSettings'
import { formatNumber } from '../../utils/formatNumber'
import { liveCircle, liveSector } from '../../utils/liveFormulas'

function initialSamples(f: FormulaEntry): Record<SampleKey, number> {
  const base: Record<SampleKey, number> = { radius: 5, angle: 60, arcFraction: 25 }
  for (const s of f.samples) base[s.key] = s.initial
  return base
}

export default function FormulaExplorerPage() {
  const { piMode, decimals } = useSettings()
  const [id, setId] = useState(FORMULAS[0]!.id)
  const formula = FORMULAS.find((f) => f.id === id) ?? FORMULAS[0]!
  const [samples, setSamples] = useState<Record<SampleKey, number>>(() => initialSamples(formula))

  const select = (f: FormulaEntry) => {
    setId(f.id)
    setSamples(initialSamples(f))
  }

  const angle = formula.angleFor(samples)
  const animRadius = useAnimatedNumber(samples.radius)
  const animAngle = useAnimatedNumber(angle ?? 0)
  const example = useMemo(() => formula.example(samples, piMode, decimals), [formula, samples, piMode, decimals])
  const circle = liveCircle(samples.radius, piMode, decimals)
  const sector = angle !== null ? liveSector(samples.radius, angle, piMode, decimals) : null

  const groups = [...new Set(FORMULAS.map((f) => f.group))]

  return (
    <div className="mx-auto grid max-w-[1680px] grid-cols-[minmax(0,1fr)] lg:h-[calc(100dvh-56px)] lg:grid-cols-[240px_minmax(0,1fr)_440px]">
      {/* Formula list */}
      <nav aria-label="รายการสูตร" className="border-b border-white/[0.06] px-4 pt-5 lg:overflow-y-auto lg:border-b-0 lg:border-r lg:px-3 lg:py-6">
        <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-4 lg:mx-0 lg:block lg:space-y-5 lg:overflow-visible lg:px-0">
          {groups.map((g) => (
            <div key={g} className="contents lg:block">
              <p className="eyebrow mb-1.5 hidden px-2 lg:block">{g}</p>
              {FORMULAS.filter((f) => f.group === g).map((f) => {
                const active = f.id === formula.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => select(f)}
                    aria-current={active ? 'true' : undefined}
                    className={`shrink-0 rounded-lg px-3 py-2 text-left text-[13px] transition-colors lg:block lg:w-full ${active ? 'bg-white/[0.07] text-white' : 'text-fog-400 hover:bg-white/[0.03] hover:text-fog-100'}`}
                  >
                    {f.name}
                  </button>
                )
              })}
            </div>
          ))}
        </div>
      </nav>

      <SceneFrame
        className="h-[42vh] min-h-[280px] border-b border-white/[0.06] lg:h-full lg:border-b-0"
        radius={animRadius}
        angle={angle === null ? null : Math.max(0.5, animAngle)}
        visible={{ ...ALL_VISIBLE, ...formula.visible }}
        highlight={formula.highlight}
        scaleMode="fixed"
        labels={{
          radius: <>r = {formatNumber(samples.radius, decimals)}</>,
          diameter: <>d = {formatNumber(samples.radius * 2, decimals)}</>,
          circumference: <>C {circle.circumference.plain}</>,
          area: <>A {circle.area.plain}</>,
          angle: angle !== null ? <>θ = {formatNumber(angle, 1)}°</> : undefined,
          arc: sector ? <>L {sector.arcLength.plain}</> : undefined,
          sector: sector ? <>S {sector.sectorArea.plain}</> : undefined,
          inscribed: angle !== null ? <>α = {formatNumber(angle / 2, 1)}°</> : undefined,
          tangent: <>90°</>,
          chord: formula.id === 'semicircle' ? <>AB = d</> : undefined,
        }}
      />

      <aside className="px-4 py-6 sm:px-6 lg:overflow-y-auto lg:border-l lg:border-white/[0.06]" aria-label="รายละเอียดสูตร">
        <PageHeader index="03" eyebrow="สำรวจสูตร" title={formula.name} />
        <AnimatePresence mode="wait">
          <motion.div key={formula.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="space-y-6">
            <div className="panel p-5">
              <Tex block math={formula.tex} className="text-2xl text-white" />
              {formula.alt?.map((a) => (
                <Tex key={a} block math={`\\text{หรือ}\\quad ${a}`} className="mt-1 text-fog-400" />
              ))}
              <p className="mt-3 text-sm leading-relaxed text-fog-300">{formula.summary}</p>
            </div>

            <div>
              <h2 className="eyebrow mb-2 px-1">ตัวแปร</h2>
              <dl className="panel divide-y divide-white/[0.05]">
                {formula.variables.map((v) => (
                  <div key={v.symbol} className="flex gap-4 px-4 py-2.5 text-sm">
                    <dt className="w-8 shrink-0 text-accent-soft">
                      <Tex math={v.symbol} />
                    </dt>
                    <dd className="text-fog-300">{v.meaning}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
                <h2 className="eyebrow">ตัวอย่าง — ลองเปลี่ยนค่า</h2>
              </div>
              <div className="panel space-y-4 p-4">
                {formula.samples.map((s) => (
                  <Slider
                    key={s.key}
                    label={s.label}
                    symbol={s.symbol}
                    value={samples[s.key]}
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    suffix={s.suffix === 'length' ? 'หน่วย' : s.suffix}
                    onChange={(v) => setSamples((cur) => ({ ...cur, [s.key]: v }))}
                  />
                ))}
                <SettingsBar compact />
              </div>
            </div>

            <div>
              <h2 className="eyebrow mb-2 px-1">วิธีทำ</h2>
              <div className="panel p-4">
                <p className="text-sm leading-relaxed text-fog-100">{example.prompt}</p>
                <ol className="mt-4 space-y-3">
                  {example.steps.map((st, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="num mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-white/[0.12] text-[10px] text-fog-400">{i + 1}</span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[13px] text-fog-400">{st.title}</p>
                        <Tex block math={st.tex} className="mt-0.5 text-fog-100" />
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="mt-4 rounded-xl border border-accent/30 bg-accent/[0.08] px-4 py-3">
                  <Tex block math={`${example.answerTex}${example.answerKind === 'length' ? '\\;\\text{หน่วย}' : example.answerKind === 'area' ? '\\;\\text{ตารางหน่วย}' : ''}`} className="text-lg text-white" />
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </aside>
    </div>
  )
}
