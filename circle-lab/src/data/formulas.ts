/**
 * Formula reference. Worked examples are produced by the shared solver, so the
 * explorer can never disagree with the calculator.
 */
import type { ElementVisibility, GeometryElement, PiMode } from '../types/circle'
import { FULL_TURN } from '../utils/circleMath'
import { solve, type CalculatorModeId, type SolveStep, type VariableDefinition, VARIABLE_MEANINGS } from '../utils/circleSolver'
import { texNumber } from '../utils/formatNumber'

export type SampleKey = 'radius' | 'angle' | 'arcFraction'

export interface SampleSpec {
  key: SampleKey
  label: string
  symbol: string
  min: number
  max: number
  step: number
  initial: number
  suffix?: 'length' | '°' | '%'
}

export interface FormulaExample {
  prompt: string
  steps: SolveStep[]
  answerTex: string
  answerKind: 'length' | 'area' | 'angle'
}

export interface FormulaEntry {
  id: string
  name: string
  group: 'พื้นฐาน' | 'ส่วนโค้งและมุม' | 'ทฤษฎีบทวงกลม'
  tex: string
  /** Alternative forms shown under the main formula. */
  alt?: string[]
  summary: string
  variables: VariableDefinition[]
  samples: SampleSpec[]
  highlight: GeometryElement[]
  visible: Partial<ElementVisibility>
  /** Central angle to draw for the given sample values (null = none). */
  angleFor: (s: Record<SampleKey, number>) => number | null
  example: (s: Record<SampleKey, number>, piMode: PiMode, decimals: number) => FormulaExample
}

const vars = (symbols: string[]): VariableDefinition[] => symbols.map((symbol) => ({ symbol, meaning: VARIABLE_MEANINGS[symbol] ?? symbol }))

const R: SampleSpec = { key: 'radius', label: 'รัศมี', symbol: 'r', min: 1, max: 10, step: 1, initial: 5, suffix: 'length' }
const THETA: SampleSpec = { key: 'angle', label: 'มุมที่จุดศูนย์กลาง', symbol: 'θ', min: 10, max: 350, step: 5, initial: 60, suffix: '°' }

function fromSolver(mode: CalculatorModeId, raw: Record<string, number>, piMode: PiMode, decimals: number, prompt: string): FormulaExample {
  const res = solve(mode, raw, { piMode, decimals, piMultiple: {} })
  if (!res.ok) return { prompt, steps: [], answerTex: '\\text{—}', answerKind: 'length' }
  const s = res.solution
  return { prompt, steps: s.steps, answerTex: `${s.symbol} = ${s.answerTex}`, answerKind: s.kind }
}

export const FORMULAS: FormulaEntry[] = [
  {
    id: 'radius-diameter',
    name: 'รัศมีและเส้นผ่านศูนย์กลาง',
    group: 'พื้นฐาน',
    tex: 'd = 2r',
    alt: ['r = \\frac{d}{2}'],
    summary: 'เส้นผ่านศูนย์กลางคือคอร์ดที่ผ่านจุดศูนย์กลาง ยาวเป็นสองเท่าของรัศมี และเป็นคอร์ดที่ยาวที่สุดของวงกลม',
    variables: vars(['d', 'r']),
    samples: [R],
    highlight: ['radius', 'diameter'],
    visible: { sector: false, arc: false, angle: false },
    angleFor: () => null,
    example: (s) => ({
      prompt: `วงกลมมีรัศมี ${s.radius} หน่วย จงหาเส้นผ่านศูนย์กลาง`,
      steps: [
        { title: 'เขียนสูตร', tex: 'd = 2r' },
        { title: `แทนค่า r = ${s.radius}`, tex: `d = 2(${texNumber(s.radius)})` },
        { title: 'คำนวณ', tex: `d = ${texNumber(2 * s.radius)}` },
      ],
      answerTex: `d = ${texNumber(2 * s.radius)}`,
      answerKind: 'length',
    }),
  },
  {
    id: 'circumference',
    name: 'ความยาวเส้นรอบวง',
    group: 'พื้นฐาน',
    tex: 'C = 2\\pi r',
    alt: ['C = \\pi d'],
    summary: 'ระยะทางรอบวงกลมหนึ่งรอบ ยาวประมาณ 3.14 เท่าของเส้นผ่านศูนย์กลางเสมอ — อัตราส่วนนี้คือ π',
    variables: vars(['C', 'r', 'd', '\\pi']),
    samples: [R],
    highlight: ['circumference', 'radius'],
    visible: { sector: false, arc: false, angle: false },
    angleFor: () => null,
    example: (s, pm, dec) => fromSolver('circumferenceFromRadius', { radius: s.radius }, pm, dec, `วงกลมมีรัศมี ${s.radius} หน่วย จงหาความยาวเส้นรอบวง`),
  },
  {
    id: 'area',
    name: 'พื้นที่วงกลม',
    group: 'พื้นฐาน',
    tex: 'A = \\pi r^2',
    alt: ['A = \\frac{\\pi d^2}{4}'],
    summary: 'ขนาดของบริเวณภายในวงกลม เพิ่มตามกำลังสองของรัศมี — รัศมีเพิ่ม 2 เท่า พื้นที่เพิ่ม 4 เท่า',
    variables: vars(['A', 'r', '\\pi']),
    samples: [R],
    highlight: ['area', 'radius'],
    visible: { sector: false, arc: false, angle: false },
    angleFor: () => null,
    example: (s, pm, dec) => fromSolver('areaFromRadius', { radius: s.radius }, pm, dec, `วงกลมมีรัศมี ${s.radius} หน่วย จงหาพื้นที่`),
  },
  {
    id: 'arc-length',
    name: 'ความยาวส่วนโค้ง',
    group: 'ส่วนโค้งและมุม',
    tex: 'L = \\frac{\\theta}{360^\\circ} \\times 2\\pi r',
    summary: 'ส่วนโค้งคือ “ส่วนหนึ่ง” ของเส้นรอบวง ตามสัดส่วนของมุมที่จุดศูนย์กลางต่อ 360°',
    variables: vars(['L', '\\theta', 'r', '\\pi']),
    samples: [R, THETA],
    highlight: ['arc', 'angle'],
    visible: { sector: true, arc: true, angle: true },
    angleFor: (s) => s.angle,
    example: (s, pm, dec) => fromSolver('arcLength', { radius: s.radius, angle: s.angle }, pm, dec, `วงกลมรัศมี ${s.radius} หน่วย มุมที่จุดศูนย์กลาง ${s.angle}° จงหาความยาวส่วนโค้ง`),
  },
  {
    id: 'sector-area',
    name: 'พื้นที่เซกเตอร์',
    group: 'ส่วนโค้งและมุม',
    tex: 'S = \\frac{\\theta}{360^\\circ} \\times \\pi r^2',
    summary: 'เซกเตอร์คือพื้นที่รูปพัดที่ล้อมด้วยรัศมีสองเส้นกับส่วนโค้ง คิดเป็นสัดส่วน θ/360° ของพื้นที่วงกลม',
    variables: vars(['S', '\\theta', 'r', '\\pi']),
    samples: [R, THETA],
    highlight: ['sector', 'angle'],
    visible: { sector: true, arc: true, angle: true },
    angleFor: (s) => s.angle,
    example: (s, pm, dec) => fromSolver('sectorArea', { radius: s.radius, angle: s.angle }, pm, dec, `วงกลมรัศมี ${s.radius} หน่วย มุมที่จุดศูนย์กลาง ${s.angle}° จงหาพื้นที่เซกเตอร์`),
  },
  {
    id: 'central-angle',
    name: 'มุมที่จุดศูนย์กลาง',
    group: 'ส่วนโค้งและมุม',
    tex: '\\theta = \\frac{L}{2\\pi r} \\times 360^\\circ',
    alt: ['\\theta = \\frac{S}{\\pi r^2} \\times 360^\\circ'],
    summary: 'มุมที่มีจุดยอดอยู่ที่จุดศูนย์กลาง หาได้ย้อนกลับจากความยาวส่วนโค้งหรือพื้นที่เซกเตอร์',
    variables: vars(['\\theta', 'L', 'r', '\\pi']),
    samples: [R, { key: 'arcFraction', label: 'ส่วนโค้งคิดเป็น', symbol: 'L/C', min: 5, max: 95, step: 5, initial: 25, suffix: '%' }],
    highlight: ['angle', 'arc'],
    visible: { sector: true, arc: true, angle: true },
    angleFor: (s) => (s.arcFraction / 100) * FULL_TURN,
    example: (s, pm, dec) => {
      // Use an arc that is a clean fraction of the circumference, entered as a multiple of π.
      const k = (s.arcFraction / 100) * 2 * s.radius
      const res = solve('angleFromArcLength', { radius: s.radius, arcLength: k }, { piMode: pm, decimals: dec, piMultiple: { arcLength: true } })
      const prompt = `วงกลมรัศมี ${s.radius} หน่วย มีส่วนโค้งยาว ${Number(k.toFixed(4))}π หน่วย จงหามุมที่จุดศูนย์กลาง`
      if (!res.ok) return { prompt, steps: [], answerTex: '\\text{—}', answerKind: 'angle' }
      return { prompt, steps: res.solution.steps, answerTex: `\\theta = ${res.solution.answerTex}`, answerKind: 'angle' }
    },
  },
  {
    id: 'inscribed-angle',
    name: 'มุมในส่วนโค้ง',
    group: 'ทฤษฎีบทวงกลม',
    tex: '\\alpha = \\frac{\\theta}{2}',
    summary: 'มุมที่มีจุดยอดบนเส้นรอบวง (มุม APB) มีขนาดครึ่งหนึ่งของมุมที่จุดศูนย์กลาง (มุม AOB) ที่รองรับด้วยส่วนโค้ง AB เดียวกัน',
    variables: vars(['\\alpha', '\\theta']),
    samples: [{ ...THETA, initial: 100 }],
    highlight: ['inscribed', 'angle'],
    visible: { sector: false, arc: true, angle: true, inscribed: true, chord: true },
    angleFor: (s) => s.angle,
    example: (s, pm, dec) => fromSolver('inscribedAngle', { angle: s.angle }, pm, dec, `มุม AOB ที่จุดศูนย์กลางมีขนาด ${s.angle}° จงหามุม APB`),
  },
  {
    id: 'semicircle',
    name: 'มุมในครึ่งวงกลม',
    group: 'ทฤษฎีบทวงกลม',
    tex: '\\angle APB = 90^\\circ',
    summary: 'ถ้า AB เป็นเส้นผ่านศูนย์กลาง มุมในครึ่งวงกลมที่รองรับด้วย AB เป็นมุมฉากเสมอ (เพราะมุมที่จุดศูนย์กลาง = 180° ครึ่งหนึ่งคือ 90°)',
    variables: vars(['\\alpha', '\\theta']),
    samples: [R],
    highlight: ['inscribed', 'chord'],
    visible: { sector: false, arc: true, angle: true, inscribed: true, chord: true, diameter: false },
    angleFor: () => 180,
    example: (s) => ({
      prompt: `AB เป็นเส้นผ่านศูนย์กลางของวงกลมรัศมี ${s.radius} หน่วย และ P อยู่บนวงกลม จงหามุม APB`,
      steps: [
        { title: 'AB เป็นเส้นผ่านศูนย์กลาง ดังนั้นมุมที่จุดศูนย์กลาง AOB เป็นมุมตรง', tex: '\\theta = 180^\\circ' },
        { title: 'ใช้ทฤษฎีบทมุมในส่วนโค้ง', tex: '\\alpha = \\frac{\\theta}{2} = \\frac{180^\\circ}{2}' },
        { title: 'คำนวณ (ไม่ขึ้นกับขนาดรัศมี)', tex: '\\alpha = 90^\\circ' },
      ],
      answerTex: '\\angle APB = 90^\\circ',
      answerKind: 'angle',
    }),
  },
  {
    id: 'tangent',
    name: 'เส้นสัมผัสวงกลม',
    group: 'ทฤษฎีบทวงกลม',
    tex: 'OA \\perp \\text{เส้นสัมผัส}',
    summary: 'เส้นสัมผัสแตะวงกลมเพียงจุดเดียว และตั้งฉากกับรัศมีที่ลากไปยังจุดสัมผัสเสมอ',
    variables: [
      { symbol: 'O', meaning: 'จุดศูนย์กลางของวงกลม' },
      { symbol: 'A', meaning: 'จุดสัมผัส' },
      { symbol: 'OA', meaning: 'รัศมีที่ลากไปยังจุดสัมผัส' },
    ],
    samples: [R],
    highlight: ['tangent', 'radius'],
    visible: { sector: false, arc: false, angle: false, tangent: true, diameter: false },
    angleFor: () => null,
    example: (s) => ({
      prompt: `เส้นตรง ℓ สัมผัสวงกลมรัศมี ${s.radius} หน่วยที่จุด A จงหามุมระหว่าง OA กับ ℓ`,
      steps: [
        { title: 'ทฤษฎีบท: รัศมีที่ลากไปยังจุดสัมผัสตั้งฉากกับเส้นสัมผัส', tex: 'OA \\perp \\ell' },
        { title: 'ดังนั้น', tex: '\\angle(OA, \\ell) = 90^\\circ' },
      ],
      answerTex: '90^\\circ',
      answerKind: 'angle',
    }),
  },
]
