import { AnimatePresence, motion } from 'framer-motion'
import { Lightbulb, RotateCcw, Wand2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ALL_VISIBLE } from '../../components/geometry/sceneConstants'
import { SceneFrame } from '../../components/geometry/SceneFrame'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { NumberField } from '../../components/ui/NumberField'
import { SettingsBar } from '../../components/ui/SettingsBar'
import { Switch } from '../../components/ui/Switch'
import { Tex } from '../../components/ui/Tex'
import { UnitSelect } from '../../components/ui/UnitSelect'
import { useAnimatedNumber } from '../../hooks/useAnimatedNumber'
import { useSettings } from '../../hooks/useSettings'
import type { ElementVisibility, QuantityKind } from '../../types/circle'
import { MODES, MODE_GROUPS, getMode, solve, type CalculatorModeId, type InputKey, type Solution } from '../../utils/circleSolver'
import { formatNumber, parseNumberInput } from '../../utils/formatNumber'
import { areaUnit, lengthUnit } from '../../utils/units'

type Fields = Partial<Record<InputKey, string>>

export default function CalculatorPage() {
  const { piMode, decimals, unit } = useSettings()
  const [modeId, setModeId] = useState<CalculatorModeId>('circumferenceFromRadius')
  const [fields, setFields] = useState<Fields>({})
  const [piMultiple, setPiMultiple] = useState<Partial<Record<InputKey, boolean>>>({})
  const mode = getMode(modeId)

  const unitFor = (kind: QuantityKind) => (kind === 'length' ? lengthUnit(unit) : kind === 'area' ? areaUnit(unit) : 'องศา')

  const anyFilled = mode.inputs.some((i) => (fields[i.key] ?? '').trim() !== '')
  const result = useMemo(() => {
    const raw: Partial<Record<InputKey, number | null>> = {}
    for (const i of mode.inputs) raw[i.key] = parseNumberInput(fields[i.key] ?? '')
    return solve(modeId, raw, { piMode, decimals, piMultiple })
  }, [mode, modeId, fields, piMode, decimals, piMultiple])

  // Only flag fields the student has typed in; an empty form is not an error.
  const errors = result.ok ? {} : result.errors
  const fieldError = (key: InputKey) => ((fields[key] ?? '').trim() !== '' || (anyFilled && !result.ok && key in errors) ? errors[key] : undefined)
  const solution = result.ok ? result.solution : null

  const selectMode = (id: CalculatorModeId) => {
    setModeId(id)
    setFields({})
  }
  const reset = () => {
    setFields({})
    setPiMultiple({})
  }
  const fillExample = () => setFields(Object.fromEntries(mode.inputs.map((i) => [i.key, i.placeholder])))

  return (
    <div className="mx-auto grid max-w-[1680px] grid-cols-[minmax(0,1fr)] lg:h-[calc(100dvh-56px)] lg:grid-cols-[minmax(420px,520px)_minmax(0,1fr)]">
      <CalculatorScene solution={solution} />

      <aside className="px-4 py-6 sm:px-6 lg:order-first lg:overflow-y-auto lg:border-r lg:border-white/[0.06]" aria-label="เครื่องคำนวณ">
        <PageHeader index="02" eyebrow="เครื่องคำนวณวงกลม" title="คำนวณพร้อมวิธีทำ">
          เลือกสิ่งที่ต้องการหา กรอกค่าที่โจทย์กำหนด แล้วดูวิธีแทนค่าทีละขั้น
        </PageHeader>

        <div className="mb-5 flex flex-wrap items-center gap-2">
          <SettingsBar />
          <UnitSelect />
        </div>

        <nav aria-label="โหมดการคำนวณ" className="space-y-3">
          {MODE_GROUPS.map((g) => (
            <div key={g.id}>
              <p className="eyebrow mb-1.5">{g.label}</p>
              <div className="flex flex-wrap gap-1.5">
                {MODES.filter((m) => m.group === g.id).map((m) => {
                  const active = m.id === modeId
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => selectMode(m.id)}
                      aria-pressed={active}
                      className={`rounded-lg border px-3 py-1.5 text-[13px] transition-colors ${active ? 'border-accent/60 bg-accent/15 text-white' : 'border-white/[0.07] text-fog-300 hover:border-white/[0.14] hover:text-fog-100'}`}
                    >
                      {m.title}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </nav>

        <section className="panel mt-6 p-4" aria-label="ค่าที่โจทย์กำหนด">
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-base font-medium text-white">{mode.title}</h2>
              <Tex block math={mode.formula} className="mt-1 text-fog-300" />
            </div>
            <div className="flex shrink-0 gap-1">
              <Button variant="ghost" icon={<Wand2 size={15} />} onClick={fillExample} title="ใส่ค่าตัวอย่าง">
                ตัวอย่าง
              </Button>
              <Button variant="ghost" icon={<RotateCcw size={15} />} onClick={reset}>
                ล้าง
              </Button>
            </div>
          </div>
          <div className="space-y-4">
            {mode.inputs.map((i) => (
              <div key={i.key}>
                <NumberField
                  label={i.label}
                  symbol={i.symbol.replace('\\theta', 'θ')}
                  value={fields[i.key] ?? ''}
                  placeholder={`เช่น ${i.placeholder}`}
                  onChange={(v) => setFields((f) => ({ ...f, [i.key]: v }))}
                  unit={unitFor(i.kind)}
                  error={fieldError(i.key)}
                  piSuffix={i.allowPiMultiple && Boolean(piMultiple[i.key])}
                />
                {i.allowPiMultiple && (
                  <div className="-mx-2 mt-1">
                    <Switch
                      label={`ค่าที่กรอกเป็นพหุคูณของ π (เช่น ${i.symbol} = 10π ให้กรอก 10)`}
                      checked={Boolean(piMultiple[i.key])}
                      onChange={(c) => setPiMultiple((p) => ({ ...p, [i.key]: c }))}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <AnimatePresence mode="wait">
          {solution ? (
            <SolutionView key={`${modeId}-${solution.answerTex}`} solution={solution} unit={unitFor(solution.kind)} />
          ) : (
            <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-6 flex items-center gap-2 px-1 text-sm text-fog-500">
              <Lightbulb size={16} strokeWidth={1.6} />
              {anyFilled ? 'ตรวจสอบค่าที่กรอกให้ถูกต้อง' : 'กรอกค่าเพื่อดูคำตอบและวิธีทำ หรือกด “ตัวอย่าง”'}
            </motion.p>
          )}
        </AnimatePresence>
      </aside>
    </div>
  )
}

function SolutionView({ solution, unit }: { solution: Solution; unit: string }) {
  const unitTex = solution.kind === 'angle' ? '' : `\\;\\text{${unit}}`
  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="mt-6 space-y-6"
      aria-live="polite"
      aria-label="คำตอบและวิธีทำ"
    >
      <div className="rounded-2xl border border-accent/30 bg-gradient-to-b from-accent/[0.12] to-accent/[0.03] p-5">
        <p className="eyebrow mb-2 text-accent-soft">คำตอบ</p>
        <Tex block math={`${solution.symbol} = ${solution.answerTex}${unitTex}`} className="text-2xl text-white" />
        {solution.exactTex && (
          <p className="mt-2 text-xs text-fog-400">
            ค่าตรงคือ <Tex math={solution.exactTex} /> · ค่าประมาณใช้ π ≈ 3.14159…
          </p>
        )}
      </div>

      <div>
        <h3 className="eyebrow mb-2 px-1">ตัวแปร</h3>
        <dl className="panel divide-y divide-white/[0.05]">
          {solution.variables.map((v) => (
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
        <h3 className="eyebrow mb-2 px-1">วิธีทำ</h3>
        <ol className="relative space-y-3 border-l border-white/[0.08] pl-5">
          {solution.steps.map((s, i) => (
            <motion.li
              key={i}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 + i * 0.06, duration: 0.25 }}
              className="relative"
            >
              <span className="num absolute -left-[31px] top-0.5 grid h-5 w-5 place-items-center rounded-full border border-white/[0.12] bg-ink-900 text-[10px] text-fog-300">
                {i + 1}
              </span>
              <p className="text-[13px] text-fog-400">{s.title}</p>
              <Tex block math={s.tex} className="mt-1 text-[15px] text-fog-100" />
            </motion.li>
          ))}
          <li className="relative">
            <span className="absolute -left-[31px] top-0.5 grid h-5 w-5 place-items-center rounded-full bg-accent text-[10px] text-white">✓</span>
            <p className="text-[13px] text-fog-400">ตอบ</p>
            <Tex block math={`${solution.symbol} = ${solution.answerTex}${unitTex}`} className="mt-1 text-[15px] text-white" />
          </li>
        </ol>
      </div>
    </motion.section>
  )
}

function CalculatorScene({ solution }: { solution: Solution | null }) {
  const radius = solution?.visual.radius ?? 5
  const angle = solution?.visual.angle ?? null
  const animAngle = useAnimatedNumber(angle ?? 0)
  const visible: ElementVisibility = {
    ...ALL_VISIBLE,
    sector: angle !== null,
    arc: angle !== null,
    angle: angle !== null,
    inscribed: Boolean(solution?.visual.highlight.includes('inscribed')),
  }
  const dec = 2
  return (
    <SceneFrame
      className="h-[42vh] min-h-[280px] border-b border-white/[0.06] lg:h-full lg:border-b-0"
      radius={radius}
      angle={angle === null ? null : Math.max(0.5, animAngle)}
      visible={visible}
      highlight={solution?.visual.highlight ?? null}
      scaleMode="fit"
      labels={{
        radius: <>r = {formatNumber(radius, dec)}</>,
        diameter: <>d = {formatNumber(radius * 2, dec)}</>,
        circumference: <>C ≈ {formatNumber(2 * Math.PI * radius, dec)}</>,
        area: <>A ≈ {formatNumber(Math.PI * radius * radius, dec)}</>,
        arc: angle !== null ? <>L ≈ {formatNumber((angle / 360) * 2 * Math.PI * radius, dec)}</> : undefined,
        sector: angle !== null ? <>S ≈ {formatNumber((angle / 360) * Math.PI * radius * radius, dec)}</> : undefined,
        angle: angle !== null ? <>θ = {formatNumber(angle, 1)}°</> : undefined,
        inscribed: angle !== null ? <>α = {formatNumber(angle / 2, 1)}°</> : undefined,
      }}
      overlay={
        <div className="pointer-events-none absolute left-4 top-4 sm:top-10">
          <p className="text-[11px] text-fog-500">{solution ? 'ภาพจำลองจากคำตอบ (ย่อ/ขยายให้พอดีจอ)' : 'ภาพตัวอย่าง — กรอกค่าเพื่อดูวงกลมของโจทย์'}</p>
        </div>
      }
    />
  )
}
