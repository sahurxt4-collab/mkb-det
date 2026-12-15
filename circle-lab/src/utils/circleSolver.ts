/**
 * Step-by-step solutions for every calculator mode.
 *
 * All arithmetic goes through circleMath.ts; this module only builds the
 * explanation (formula, substitution, working, answer) as LaTeX strings.
 */
import type { GeometryElement, PiMode, QuantityKind } from '../types/circle'
import {
  CircleMathError,
  FULL_TURN,
  assertCentralAngle,
  assertPositive,
  calculateAreaFromDiameter,
  calculateAreaFromRadius,
  calculateArcLength,
  calculateCentralAngleFromArcLength,
  calculateCentralAngleFromSectorArea,
  calculateCircumferenceFromDiameter,
  calculateCircumferenceFromRadius,
  calculateDiameterFromArea,
  calculateDiameterFromCircumference,
  calculateInscribedAngle,
  calculateRadiusFromArea,
  calculateRadiusFromCircumference,
  calculateSectorArea,
  piValue,
} from './circleMath'
import { isRounded, texCoefficient, texNumber, texOverPi, texPiMultiple, toFraction } from './formatNumber'

export type CalculatorModeId =
  | 'circumferenceFromRadius'
  | 'circumferenceFromDiameter'
  | 'areaFromRadius'
  | 'areaFromDiameter'
  | 'radiusFromCircumference'
  | 'diameterFromCircumference'
  | 'radiusFromArea'
  | 'diameterFromArea'
  | 'arcLength'
  | 'sectorArea'
  | 'angleFromArcLength'
  | 'angleFromSectorArea'
  | 'inscribedAngle'

export type InputKey = 'radius' | 'diameter' | 'circumference' | 'area' | 'angle' | 'arcLength' | 'sectorArea'

export interface InputSpec {
  key: InputKey
  symbol: string
  label: string
  kind: QuantityKind
  /** Quantities that naturally contain π may be entered as a multiple of π (exact mode). */
  allowPiMultiple: boolean
  placeholder: string
}

export interface ModeSpec {
  id: CalculatorModeId
  group: 'circumference' | 'area' | 'reverse' | 'sector' | 'angle'
  title: string
  short: string
  inputs: InputSpec[]
  output: { symbol: string; label: string; kind: QuantityKind }
  formula: string
}

export const INPUTS: Record<InputKey, Omit<InputSpec, 'placeholder'>> = {
  radius: { key: 'radius', symbol: 'r', label: 'รัศมี', kind: 'length', allowPiMultiple: false },
  diameter: { key: 'diameter', symbol: 'd', label: 'เส้นผ่านศูนย์กลาง', kind: 'length', allowPiMultiple: false },
  circumference: { key: 'circumference', symbol: 'C', label: 'ความยาวเส้นรอบวง', kind: 'length', allowPiMultiple: true },
  area: { key: 'area', symbol: 'A', label: 'พื้นที่วงกลม', kind: 'area', allowPiMultiple: true },
  angle: { key: 'angle', symbol: '\\theta', label: 'มุมที่จุดศูนย์กลาง', kind: 'angle', allowPiMultiple: false },
  arcLength: { key: 'arcLength', symbol: 'L', label: 'ความยาวส่วนโค้ง', kind: 'length', allowPiMultiple: true },
  sectorArea: { key: 'sectorArea', symbol: 'S', label: 'พื้นที่เซกเตอร์', kind: 'area', allowPiMultiple: true },
}

const input = (key: InputKey, placeholder: string): InputSpec => ({ ...INPUTS[key], placeholder })

export const MODES: ModeSpec[] = [
  { id: 'circumferenceFromRadius', group: 'circumference', title: 'เส้นรอบวงจากรัศมี', short: 'C จาก r',
    inputs: [input('radius', '7')], output: { symbol: 'C', label: 'ความยาวเส้นรอบวง', kind: 'length' }, formula: 'C = 2\\pi r' },
  { id: 'circumferenceFromDiameter', group: 'circumference', title: 'เส้นรอบวงจากเส้นผ่านศูนย์กลาง', short: 'C จาก d',
    inputs: [input('diameter', '14')], output: { symbol: 'C', label: 'ความยาวเส้นรอบวง', kind: 'length' }, formula: 'C = \\pi d' },
  { id: 'areaFromRadius', group: 'area', title: 'พื้นที่จากรัศมี', short: 'A จาก r',
    inputs: [input('radius', '7')], output: { symbol: 'A', label: 'พื้นที่วงกลม', kind: 'area' }, formula: 'A = \\pi r^2' },
  { id: 'areaFromDiameter', group: 'area', title: 'พื้นที่จากเส้นผ่านศูนย์กลาง', short: 'A จาก d',
    inputs: [input('diameter', '14')], output: { symbol: 'A', label: 'พื้นที่วงกลม', kind: 'area' }, formula: 'A = \\pi \\left(\\frac{d}{2}\\right)^2' },
  { id: 'radiusFromCircumference', group: 'reverse', title: 'รัศมีจากเส้นรอบวง', short: 'r จาก C',
    inputs: [input('circumference', '44')], output: { symbol: 'r', label: 'รัศมี', kind: 'length' }, formula: 'r = \\frac{C}{2\\pi}' },
  { id: 'diameterFromCircumference', group: 'reverse', title: 'เส้นผ่านศูนย์กลางจากเส้นรอบวง', short: 'd จาก C',
    inputs: [input('circumference', '44')], output: { symbol: 'd', label: 'เส้นผ่านศูนย์กลาง', kind: 'length' }, formula: 'd = \\frac{C}{\\pi}' },
  { id: 'radiusFromArea', group: 'reverse', title: 'รัศมีจากพื้นที่', short: 'r จาก A',
    inputs: [input('area', '154')], output: { symbol: 'r', label: 'รัศมี', kind: 'length' }, formula: 'r = \\sqrt{\\frac{A}{\\pi}}' },
  { id: 'diameterFromArea', group: 'reverse', title: 'เส้นผ่านศูนย์กลางจากพื้นที่', short: 'd จาก A',
    inputs: [input('area', '154')], output: { symbol: 'd', label: 'เส้นผ่านศูนย์กลาง', kind: 'length' }, formula: 'd = 2\\sqrt{\\frac{A}{\\pi}}' },
  { id: 'arcLength', group: 'sector', title: 'ความยาวส่วนโค้ง', short: 'L',
    inputs: [input('radius', '6'), input('angle', '60')], output: { symbol: 'L', label: 'ความยาวส่วนโค้ง', kind: 'length' },
    formula: 'L = \\frac{\\theta}{360^\\circ} \\times 2\\pi r' },
  { id: 'sectorArea', group: 'sector', title: 'พื้นที่เซกเตอร์', short: 'S',
    inputs: [input('radius', '6'), input('angle', '60')], output: { symbol: 'S', label: 'พื้นที่เซกเตอร์', kind: 'area' },
    formula: 'S = \\frac{\\theta}{360^\\circ} \\times \\pi r^2' },
  { id: 'angleFromArcLength', group: 'angle', title: 'มุมที่จุดศูนย์กลางจากส่วนโค้ง', short: 'θ จาก L',
    inputs: [input('radius', '6'), input('arcLength', '2')], output: { symbol: '\\theta', label: 'มุมที่จุดศูนย์กลาง', kind: 'angle' },
    formula: '\\theta = \\frac{L}{2\\pi r} \\times 360^\\circ' },
  { id: 'angleFromSectorArea', group: 'angle', title: 'มุมที่จุดศูนย์กลางจากพื้นที่เซกเตอร์', short: 'θ จาก S',
    inputs: [input('radius', '6'), input('sectorArea', '6')], output: { symbol: '\\theta', label: 'มุมที่จุดศูนย์กลาง', kind: 'angle' },
    formula: '\\theta = \\frac{S}{\\pi r^2} \\times 360^\\circ' },
  { id: 'inscribedAngle', group: 'angle', title: 'มุมในส่วนโค้งของวงกลม', short: 'มุมในส่วนโค้ง',
    inputs: [input('angle', '100')], output: { symbol: '\\alpha', label: 'มุมในส่วนโค้ง', kind: 'angle' },
    formula: '\\alpha = \\frac{\\theta}{2}' },
]

export const MODE_GROUPS: { id: ModeSpec['group']; label: string }[] = [
  { id: 'circumference', label: 'เส้นรอบวง' },
  { id: 'area', label: 'พื้นที่' },
  { id: 'reverse', label: 'หาค่าย้อนกลับ' },
  { id: 'sector', label: 'ส่วนโค้งและเซกเตอร์' },
  { id: 'angle', label: 'มุม' },
]

export function getMode(id: CalculatorModeId): ModeSpec {
  const mode = MODES.find((m) => m.id === id)
  if (!mode) throw new Error(`Unknown calculator mode: ${id}`)
  return mode
}

export interface VariableDefinition {
  symbol: string
  meaning: string
}

export const VARIABLE_MEANINGS: Record<string, string> = {
  r: 'รัศมี — ระยะจากจุดศูนย์กลางถึงเส้นรอบวง',
  d: 'เส้นผ่านศูนย์กลาง — ส่วนของเส้นตรงที่ผ่านจุดศูนย์กลาง (d = 2r)',
  C: 'ความยาวเส้นรอบวง',
  A: 'พื้นที่วงกลม',
  L: 'ความยาวส่วนโค้ง',
  S: 'พื้นที่เซกเตอร์ (พื้นที่รูปพัด)',
  '\\theta': 'มุมที่จุดศูนย์กลาง (องศา)',
  '\\alpha': 'มุมในส่วนโค้ง (มุมที่จุดบนเส้นรอบวง)',
  '\\pi': 'พาย ≈ 3.14159… อัตราส่วนเส้นรอบวงต่อเส้นผ่านศูนย์กลาง',
}

export interface SolveStep {
  title: string
  tex: string
}

export interface Solution {
  mode: CalculatorModeId
  formula: string
  variables: VariableDefinition[]
  steps: SolveStep[]
  /** Numeric answer: Math.PI in exact/mathPi mode, 3.14 in approx314 mode. */
  value: number
  /** Answer as LaTeX, e.g. "10\pi \approx 31.42" or "31.4". */
  answerTex: string
  /** Exact symbolic form, present only in exact mode. */
  exactTex?: string
  symbol: string
  kind: QuantityKind
  /** What the 3D scene should draw for this problem. */
  visual: { radius: number; angle: number | null; highlight: GeometryElement[] }
}

export interface SolveOptions {
  piMode: PiMode
  decimals: number
  /** Inputs entered as k meaning k·π (only for quantities with allowPiMultiple). */
  piMultiple: Partial<Record<InputKey, boolean>>
}

export type SolveResult = { ok: true; solution: Solution } | { ok: false; errors: Partial<Record<InputKey, string>> }

// ----------------------------------------------------------------- helpers

interface Ctx {
  exact: boolean
  p: number
  /** π as it appears in a substitution line. */
  piSub: string
  dec: number
}

function makeCtx(opts: SolveOptions): Ctx {
  const exact = opts.piMode === 'exact'
  const piSub = opts.piMode === 'approx314' ? '3.14' : opts.piMode === 'mathPi' ? '(3.14159\\ldots)' : '\\pi'
  return { exact, p: piValue(opts.piMode), piSub, dec: opts.decimals }
}

const n = (v: number) => texNumber(v, 6)

function approxTex(value: number, ctx: Ctx): string {
  return `${isRounded(value, ctx.dec) ? '\\approx' : '='} ${texNumber(value, ctx.dec)}`
}

/** Final line for a quantity that is coef·π in exact mode. */
function piResult(symbol: string, coef: number, value: number, ctx: Ctx) {
  if (ctx.exact) {
    const exactTex = texPiMultiple(coef)
    return { exactTex, answerTex: `${exactTex} \\approx ${texNumber(value, ctx.dec)}`, line: `${symbol} = ${exactTex}` }
  }
  return { answerTex: texNumber(value, ctx.dec), line: `${symbol} ${approxTex(value, ctx)}` }
}

/** √k as LaTeX: a perfect square or simple rational root becomes a plain number. */
function sqrtTex(k: number): { tex: string; clean: boolean } {
  const root = Math.sqrt(k)
  const f = toFraction(root, 100)
  if (f) return { tex: texCoefficient(root), clean: true }
  return { tex: `\\sqrt{${texCoefficient(k)}}`, clean: false }
}

interface Given {
  /** Numeric value (π multiples already expanded with the active π). */
  value: number
  /** Coefficient k when entered as k·π, else null. */
  piCoef: number | null
  tex: string
}

function given(raw: number, asPi: boolean, ctx: Ctx): Given {
  return asPi
    ? { value: raw * ctx.p, piCoef: raw, tex: texPiMultiple(raw) }
    : { value: raw, piCoef: null, tex: n(raw) }
}

/** In decimal modes a k·π input is first expanded with the chosen π. */
function expandStep(symbol: string, g: Given, ctx: Ctx): SolveStep[] {
  if (g.piCoef === null || ctx.exact) return []
  return [{ title: `แปลง ${symbol} ที่อยู่ในรูปพหุคูณของ π เป็นทศนิยม`, tex: `${symbol} = ${texCoefficient(g.piCoef)} \\times ${ctx.piSub} ${approxTex(g.value, ctx)}` }]
}

function variables(symbols: string[]): VariableDefinition[] {
  return symbols.map((symbol) => ({ symbol, meaning: VARIABLE_MEANINGS[symbol] ?? symbol }))
}

// ----------------------------------------------------------------- solve

export function solve(modeId: CalculatorModeId, raw: Partial<Record<InputKey, number | null>>, opts: SolveOptions): SolveResult {
  const mode = getMode(modeId)
  const errors: Partial<Record<InputKey, string>> = {}
  const vals: Partial<Record<InputKey, number>> = {}
  for (const spec of mode.inputs) {
    const v = raw[spec.key]
    if (v === null || v === undefined) {
      errors[spec.key] = 'กรุณากรอกตัวเลข'
      continue
    }
    try {
      if (spec.kind === 'angle') assertCentralAngle(v, spec.key)
      else assertPositive(v, spec.key)
      vals[spec.key] = v
    } catch (e) {
      errors[spec.key] = e instanceof CircleMathError ? e.message : 'ค่าไม่ถูกต้อง'
    }
  }
  if (Object.keys(errors).length > 0) return { ok: false, errors }

  try {
    return { ok: true, solution: build(mode, vals, opts) }
  } catch (e) {
    if (e instanceof CircleMathError) {
      const key = (mode.inputs.find((i) => i.key === e.field)?.key ?? mode.inputs[mode.inputs.length - 1]!.key) as InputKey
      return { ok: false, errors: { [key]: e.message } }
    }
    throw e
  }
}

function build(mode: ModeSpec, vals: Partial<Record<InputKey, number>>, opts: SolveOptions): Solution {
  const ctx = makeCtx(opts)
  const asPi = (k: InputKey) => ctx.exact && INPUTS[k].allowPiMultiple && Boolean(opts.piMultiple[k])
  const asPiAny = (k: InputKey) => INPUTS[k].allowPiMultiple && Boolean(opts.piMultiple[k])
  const g = (k: InputKey) => given(vals[k] as number, asPiAny(k), ctx)
  const steps: SolveStep[] = []
  const base = { mode: mode.id, formula: mode.formula, symbol: mode.output.symbol, kind: mode.output.kind }

  switch (mode.id) {
    case 'circumferenceFromRadius': {
      const r = vals.radius as number
      const C = calculateCircumferenceFromRadius(r, ctx.p)
      steps.push({ title: 'เขียนสูตร', tex: 'C = 2\\pi r' })
      steps.push({ title: `แทนค่า r = ${fmtPlain(r)}`, tex: ctx.exact ? `C = 2\\pi(${n(r)})` : `C = 2 \\times ${ctx.piSub} \\times ${n(r)}` })
      const res = piResult('C', 2 * r, C, ctx)
      steps.push({ title: 'คำนวณ', tex: res.line })
      return { ...base, variables: variables(['C', 'r', '\\pi']), steps, value: C, answerTex: res.answerTex, exactTex: res.exactTex,
        visual: { radius: r, angle: null, highlight: ['circumference', 'radius'] } }
    }
    case 'circumferenceFromDiameter': {
      const d = vals.diameter as number
      const C = calculateCircumferenceFromDiameter(d, ctx.p)
      steps.push({ title: 'เขียนสูตร', tex: 'C = \\pi d' })
      steps.push({ title: `แทนค่า d = ${fmtPlain(d)}`, tex: ctx.exact ? `C = \\pi(${n(d)})` : `C = ${ctx.piSub} \\times ${n(d)}` })
      const res = piResult('C', d, C, ctx)
      steps.push({ title: 'คำนวณ', tex: res.line })
      return { ...base, variables: variables(['C', 'd', '\\pi']), steps, value: C, answerTex: res.answerTex, exactTex: res.exactTex,
        visual: { radius: d / 2, angle: null, highlight: ['circumference', 'diameter'] } }
    }
    case 'areaFromRadius': {
      const r = vals.radius as number
      const A = calculateAreaFromRadius(r, ctx.p)
      steps.push({ title: 'เขียนสูตร', tex: 'A = \\pi r^2' })
      steps.push({ title: `แทนค่า r = ${fmtPlain(r)}`, tex: ctx.exact ? `A = \\pi(${n(r)})^2` : `A = ${ctx.piSub} \\times ${n(r)}^2` })
      steps.push({ title: 'ยกกำลังสอง', tex: ctx.exact ? `A = \\pi \\times ${n(r * r)}` : `A = ${ctx.piSub} \\times ${n(r * r)}` })
      const res = piResult('A', r * r, A, ctx)
      steps.push({ title: 'คำนวณ', tex: res.line })
      return { ...base, variables: variables(['A', 'r', '\\pi']), steps, value: A, answerTex: res.answerTex, exactTex: res.exactTex,
        visual: { radius: r, angle: null, highlight: ['area', 'radius'] } }
    }
    case 'areaFromDiameter': {
      const d = vals.diameter as number
      const r = d / 2
      const A = calculateAreaFromDiameter(d, ctx.p)
      steps.push({ title: 'หารัศมีจากเส้นผ่านศูนย์กลาง', tex: `r = \\frac{d}{2} = \\frac{${n(d)}}{2} = ${n(r)}` })
      steps.push({ title: 'ใช้สูตรพื้นที่', tex: 'A = \\pi r^2' })
      steps.push({ title: `แทนค่า r = ${fmtPlain(r)}`, tex: ctx.exact ? `A = \\pi(${n(r)})^2 = \\pi \\times ${n(r * r)}` : `A = ${ctx.piSub} \\times ${n(r)}^2 = ${ctx.piSub} \\times ${n(r * r)}` })
      const res = piResult('A', r * r, A, ctx)
      steps.push({ title: 'คำนวณ', tex: res.line })
      return { ...base, variables: variables(['A', 'd', 'r', '\\pi']), steps, value: A, answerTex: res.answerTex, exactTex: res.exactTex,
        visual: { radius: r, angle: null, highlight: ['area', 'diameter'] } }
    }
    case 'radiusFromCircumference':
    case 'diameterFromCircumference': {
      const C = g('circumference')
      const isR = mode.id === 'radiusFromCircumference'
      const out = isR ? calculateRadiusFromCircumference(C.value, ctx.p) : calculateDiameterFromCircumference(C.value, ctx.p)
      const sym = isR ? 'r' : 'd'
      const div = isR ? '2\\pi' : '\\pi'
      const divSub = isR ? `2 \\times ${ctx.piSub}` : ctx.piSub
      steps.push({ title: 'เริ่มจากสูตรเส้นรอบวง', tex: isR ? 'C = 2\\pi r' : 'C = \\pi d' })
      steps.push({ title: `จัดรูปสมการให้ ${sym} อยู่ข้างเดียว`, tex: `${sym} = \\frac{C}{${div}}` })
      steps.push(...expandStep('C', C, ctx))
      let answerTex: string
      let exactTex: string | undefined
      if (ctx.exact && asPi('circumference') && C.piCoef !== null) {
        const k = isR ? C.piCoef / 2 : C.piCoef
        steps.push({ title: `แทนค่า C = ${fmtPlain(C.piCoef)}π`, tex: `${sym} = \\frac{${C.tex}}{${div}}` })
        steps.push({ title: 'ตัด π ทั้งเศษและส่วน', tex: `${sym} = ${texCoefficient(k)}` })
        exactTex = texCoefficient(k)
        answerTex = isRounded(out, ctx.dec) ? `${exactTex} \\approx ${texNumber(out, ctx.dec)}` : exactTex
      } else if (ctx.exact) {
        const k = isR ? C.value / 2 : C.value
        steps.push({ title: `แทนค่า C = ${fmtPlain(C.value)}`, tex: `${sym} = \\frac{${n(C.value)}}{${div}} = ${texOverPi(k)}` })
        exactTex = texOverPi(k)
        steps.push({ title: 'ประมาณค่าด้วย π ≈ 3.14159…', tex: `${sym} ${approxTex(out, ctx)}` })
        answerTex = `${exactTex} \\approx ${texNumber(out, ctx.dec)}`
      } else {
        steps.push({ title: `แทนค่า C = ${fmtPlain(C.value)}`, tex: `${sym} = \\frac{${n(C.value)}}{${divSub}}` })
        if (isR) steps.push({ title: 'คูณตัวส่วน', tex: `${sym} = \\frac{${n(C.value)}}{${n(2 * ctx.p)}}` })
        steps.push({ title: 'คำนวณ', tex: `${sym} ${approxTex(out, ctx)}` })
        answerTex = texNumber(out, ctx.dec)
      }
      const r = isR ? out : out / 2
      return { ...base, variables: variables([sym, 'C', '\\pi']), steps, value: out, answerTex, exactTex,
        visual: { radius: r, angle: null, highlight: ['circumference', isR ? 'radius' : 'diameter'] } }
    }
    case 'radiusFromArea':
    case 'diameterFromArea': {
      const A = g('area')
      const isR = mode.id === 'radiusFromArea'
      const out = isR ? calculateRadiusFromArea(A.value, ctx.p) : calculateDiameterFromArea(A.value, ctx.p)
      const r = isR ? out : out / 2
      steps.push({ title: 'เริ่มจากสูตรพื้นที่', tex: 'A = \\pi r^2' })
      steps.push({ title: 'จัดรูปสมการ', tex: 'r^2 = \\frac{A}{\\pi} \\quad\\Rightarrow\\quad r = \\sqrt{\\frac{A}{\\pi}}' })
      steps.push(...expandStep('A', A, ctx))
      let answerTex: string
      let exactTex: string | undefined
      if (ctx.exact && asPi('area') && A.piCoef !== null) {
        const root = sqrtTex(A.piCoef)
        steps.push({ title: 'แทนค่าและตัด π', tex: `r = \\sqrt{\\frac{${A.tex}}{\\pi}} = \\sqrt{${texCoefficient(A.piCoef)}} = ${root.tex}` })
        if (isR) {
          exactTex = root.tex
        } else {
          const dRoot = root.clean ? texCoefficient(2 * Math.sqrt(A.piCoef)) : `2${root.tex}`
          steps.push({ title: 'เส้นผ่านศูนย์กลาง = 2 เท่าของรัศมี', tex: `d = 2r = ${dRoot}` })
          exactTex = dRoot
        }
        answerTex = isRounded(out, ctx.dec) ? `${exactTex} \\approx ${texNumber(out, ctx.dec)}` : exactTex
      } else {
        const inner = A.value / ctx.p
        if (ctx.exact) {
          steps.push({ title: `แทนค่า A = ${fmtPlain(A.value)}`, tex: `r = \\sqrt{\\frac{${n(A.value)}}{\\pi}} ${approxTex(r, ctx)}` })
          exactTex = isR ? `\\sqrt{\\frac{${n(A.value)}}{\\pi}}` : `2\\sqrt{\\frac{${n(A.value)}}{\\pi}}`
        } else {
          steps.push({ title: `แทนค่า A = ${fmtPlain(A.value)}`, tex: `r = \\sqrt{\\frac{${n(A.value)}}{${ctx.piSub}}}` })
          steps.push({ title: 'หารภายในเครื่องหมายราก', tex: `r = \\sqrt{${texNumber(inner, 4)}}` })
          steps.push({ title: 'ถอดรากที่สอง', tex: `r ${approxTex(r, ctx)}` })
        }
        if (!isR) steps.push({ title: 'เส้นผ่านศูนย์กลาง = 2 เท่าของรัศมี', tex: `d = 2r ${approxTex(out, ctx)}` })
        answerTex = exactTex ? `${exactTex} \\approx ${texNumber(out, ctx.dec)}` : texNumber(out, ctx.dec)
      }
      return { ...base, variables: variables(isR ? ['r', 'A', '\\pi'] : ['d', 'r', 'A', '\\pi']), steps, value: out, answerTex, exactTex,
        visual: { radius: r, angle: null, highlight: ['area', isR ? 'radius' : 'diameter'] } }
    }
    case 'arcLength':
    case 'sectorArea': {
      const r = vals.radius as number
      const t = vals.angle as number
      const isArc = mode.id === 'arcLength'
      const sym = isArc ? 'L' : 'S'
      const out = isArc ? calculateArcLength(r, t, ctx.p) : calculateSectorArea(r, t, ctx.p)
      const whole = isArc ? '2\\pi r' : '\\pi r^2'
      steps.push({ title: 'เขียนสูตร', tex: `${sym} = \\frac{\\theta}{360^\\circ} \\times ${whole}` })
      steps.push({
        title: `แทนค่า r = ${fmtPlain(r)}, θ = ${fmtPlain(t)}°`,
        tex: ctx.exact
          ? `${sym} = \\frac{${n(t)}^\\circ}{360^\\circ} \\times ${isArc ? `2\\pi(${n(r)})` : `\\pi(${n(r)})^2`}`
          : `${sym} = \\frac{${n(t)}}{360} \\times ${isArc ? `2 \\times ${ctx.piSub} \\times ${n(r)}` : `${ctx.piSub} \\times ${n(r)}^2`}`,
      })
      const frac = t / FULL_TURN
      const fracTex = texCoefficient(frac)
      steps.push({ title: 'ลดรูปเศษส่วนของมุม', tex: `\\frac{${n(t)}}{360} = ${fracTex}` })
      const coef = isArc ? frac * 2 * r : frac * r * r
      if (!ctx.exact) {
        const wholeVal = isArc ? 2 * ctx.p * r : ctx.p * r * r
        steps.push({ title: isArc ? 'หาเส้นรอบวงทั้งวง' : 'หาพื้นที่ทั้งวง', tex: `${whole} = ${texNumber(wholeVal, 4)}` })
        steps.push({ title: 'คูณด้วยสัดส่วนของมุม', tex: `${sym} = ${fracTex} \\times ${texNumber(wholeVal, 4)}` })
      }
      const res = piResult(sym, coef, out, ctx)
      steps.push({ title: 'คำนวณ', tex: res.line })
      return { ...base, variables: variables([sym, '\\theta', 'r', '\\pi']), steps, value: out, answerTex: res.answerTex, exactTex: res.exactTex,
        visual: { radius: r, angle: t, highlight: isArc ? ['arc', 'angle'] : ['sector', 'angle'] } }
    }
    case 'angleFromArcLength':
    case 'angleFromSectorArea': {
      const r = vals.radius as number
      const isArc = mode.id === 'angleFromArcLength'
      const key: InputKey = isArc ? 'arcLength' : 'sectorArea'
      const sym = isArc ? 'L' : 'S'
      const q = g(key)
      const theta = isArc ? calculateCentralAngleFromArcLength(r, q.value, ctx.p) : calculateCentralAngleFromSectorArea(r, q.value, ctx.p)
      const whole = isArc ? '2\\pi r' : '\\pi r^2'
      steps.push({ title: 'เริ่มจากสูตร', tex: `${sym} = \\frac{\\theta}{360^\\circ} \\times ${whole}` })
      steps.push({ title: 'จัดรูปสมการให้ θ อยู่ข้างเดียว', tex: `\\theta = \\frac{${sym}}{${whole}} \\times 360^\\circ` })
      steps.push(...expandStep(sym, q, ctx))
      let answerTex: string
      let exactTex: string | undefined
      if (ctx.exact && asPi(key) && q.piCoef !== null) {
        const wholeCoef = isArc ? 2 * r : r * r
        steps.push({ title: 'แทนค่าและตัด π', tex: `\\theta = \\frac{${q.tex}}{${texPiMultiple(wholeCoef)}} \\times 360^\\circ = ${texCoefficient(q.piCoef / wholeCoef)} \\times 360^\\circ` })
        steps.push({ title: 'คำนวณ', tex: `\\theta ${approxTex(theta, ctx)}^\\circ` })
        exactTex = `${texCoefficient(theta)}^\\circ`
        answerTex = `${texNumber(theta, ctx.dec)}^\\circ`
      } else {
        const wholeVal = isArc ? 2 * ctx.p * r : ctx.p * r * r
        steps.push({
          title: `แทนค่า r = ${fmtPlain(r)}, ${sym} = ${fmtPlain(q.value)}`,
          tex: ctx.exact
            ? `\\theta = \\frac{${n(q.value)}}{${isArc ? `2\\pi(${n(r)})` : `\\pi(${n(r)})^2`}} \\times 360^\\circ`
            : `\\theta = \\frac{${n(q.value)}}{${texNumber(wholeVal, 4)}} \\times 360^\\circ`,
        })
        steps.push({ title: 'คำนวณ', tex: `\\theta ${approxTex(theta, ctx)}^\\circ` })
        answerTex = `${texNumber(theta, ctx.dec)}^\\circ`
      }
      return { ...base, variables: variables(['\\theta', sym, 'r', '\\pi']), steps, value: theta, answerTex, exactTex,
        visual: { radius: r, angle: theta, highlight: isArc ? ['arc', 'angle'] : ['sector', 'angle'] } }
    }
    case 'inscribedAngle': {
      const t = vals.angle as number
      const alpha = calculateInscribedAngle(t)
      steps.push({ title: 'ทฤษฎีบท: มุมในส่วนโค้งมีขนาดครึ่งหนึ่งของมุมที่จุดศูนย์กลางที่รองรับด้วยส่วนโค้งเดียวกัน', tex: '\\alpha = \\frac{\\theta}{2}' })
      steps.push({ title: `แทนค่า θ = ${fmtPlain(t)}°`, tex: `\\alpha = \\frac{${n(t)}^\\circ}{2}` })
      steps.push({ title: 'คำนวณ', tex: `\\alpha ${approxTex(alpha, ctx)}^\\circ` })
      return { ...base, variables: variables(['\\alpha', '\\theta']), steps, value: alpha, answerTex: `${texNumber(alpha, ctx.dec)}^\\circ`,
        visual: { radius: 5, angle: t, highlight: ['inscribed', 'angle'] } }
    }
  }
}

function fmtPlain(v: number): string {
  return v.toLocaleString('en-US', { maximumFractionDigits: 6 })
}
