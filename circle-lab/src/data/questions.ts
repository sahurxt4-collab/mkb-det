/**
 * Randomised Grade 9 circle questions. Each generator builds one question with
 * fresh numbers; answers are computed with circleMath, never hardcoded.
 */
import {
  PI_314,
  calculateAreaFromDiameter,
  calculateAreaFromRadius,
  calculateArcLength,
  calculateCentralAngleFromArcLength,
  calculateCircumferenceFromRadius,
  calculateDiameterFromCircumference,
  calculateInscribedAngle,
  calculateRadiusFromArea,
  calculateSectorArea,
} from '../utils/circleMath'
import { formatNumber, texNumber, texPiMultiple } from '../utils/formatNumber'

export type Topic = 'circumference' | 'area' | 'radius' | 'arc' | 'sector' | 'theorem'

export const TOPIC_LABELS: Record<Topic, string> = {
  circumference: 'เส้นรอบวง',
  area: 'พื้นที่',
  radius: 'รัศมีและเส้นผ่านศูนย์กลาง',
  arc: 'ส่วนโค้ง',
  sector: 'เซกเตอร์',
  theorem: 'ทฤษฎีบทวงกลม',
}

export interface Choice {
  /** LaTeX of the value; the unit is shown separately as plain Thai text. */
  tex: string
  unit: string
}

export interface Question {
  id: string
  topic: Topic
  prompt: string
  choices: Choice[]
  answerIndex: number
  /** Explanation as LaTeX lines plus one Thai sentence. */
  explanation: { text: string; tex: string[] }
}

export type Rng = () => number

export function pick<T>(rng: Rng, items: readonly T[]): T {
  return items[Math.floor(rng() * items.length)]!
}

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j]!, out[i]!]
  }
  return out
}

/** Deterministic RNG for tests (mulberry32). */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Put the correct answer among distinct distractors, shuffled. */
function assemble(rng: Rng, id: string, topic: Topic, prompt: string, correct: Choice, distractors: Choice[], explanation: Question['explanation']): Question {
  const seen = new Set([correct.tex])
  const wrong: Choice[] = []
  for (const d of distractors) {
    if (!seen.has(d.tex)) {
      seen.add(d.tex)
      wrong.push(d)
    }
    if (wrong.length === 3) break
  }
  if (wrong.length < 3) throw new Error(`question ${id} needs 3 distinct distractors`)
  const choices = shuffle(rng, [correct, ...wrong])
  return { id, topic, prompt, choices, answerIndex: choices.indexOf(correct), explanation }
}

const L = 'ซม.'
const A = 'ตร.ซม.'
const DEG = ''
const piC = (k: number, unit: string): Choice => ({ tex: texPiMultiple(k), unit })
const numC = (v: number, unit: string, dec = 2): Choice => ({ tex: texNumber(v, dec), unit })
const degC = (v: number): Choice => ({ tex: `${texNumber(v, 2)}^\\circ`, unit: DEG })

type Generator = (rng: Rng) => Question

export const GENERATORS: Generator[] = [
  // Circumference from radius (exact π form)
  (rng) => {
    const r = pick(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12, 15])
    const C = calculateCircumferenceFromRadius(r, 1) // coefficient of π
    return assemble(rng, `c-r-${r}`, 'circumference', `วงกลมมีรัศมี ${r} ซม. ความยาวเส้นรอบวงเท่ากับเท่าใด`, piC(C, L),
      [piC(r, L), piC(r * r, L), piC(4 * r, L), piC(C + 2, L)],
      { text: 'ใช้สูตร C = 2πr (ระวังอย่าสับสนกับพื้นที่ πr²)', tex: [`C = 2\\pi r = 2\\pi(${r}) = ${texPiMultiple(C)}\\;\\text{ซม.}`] })
  },
  // Circumference from diameter with 3.14
  (rng) => {
    const d = pick(rng, [10, 20, 14, 30, 50, 8, 16])
    const C = d * PI_314
    return assemble(rng, `c-d-${d}`, 'circumference', `วงกลมมีเส้นผ่านศูนย์กลาง ${d} ซม. ความยาวเส้นรอบวงประมาณเท่าใด (ใช้ π ≈ 3.14)`, numC(C, L),
      [numC(2 * C, L), numC(C / 2, L), numC(calculateAreaFromDiameter(d, PI_314), L), numC(C + 3.14, L)],
      { text: 'ใช้สูตร C = πd โดยไม่ต้องคูณ 2 เพราะ d = 2r แล้ว', tex: [`C = \\pi d = 3.14 \\times ${d} = ${texNumber(C, 2)}\\;\\text{ซม.}`] })
  },
  // Area from radius (exact)
  (rng) => {
    const r = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    const k = calculateAreaFromRadius(r, 1)
    return assemble(rng, `a-r-${r}`, 'area', `วงกลมมีรัศมี ${r} ซม. มีพื้นที่เท่าใด`, piC(k, A),
      [piC(2 * r, A), piC(4 * r * r, A), piC(r, A), piC(k + r, A)],
      { text: 'พื้นที่วงกลม A = πr² ยกกำลังสองเฉพาะรัศมี', tex: [`A = \\pi r^2 = \\pi(${r})^2 = ${texPiMultiple(k)}\\;\\text{ตร.ซม.}`] })
  },
  // Area from diameter, 3.14
  (rng) => {
    const d = pick(rng, [10, 20, 4, 8, 12, 6])
    const Av = calculateAreaFromDiameter(d, PI_314)
    return assemble(rng, `a-d-${d}`, 'area', `วงกลมมีเส้นผ่านศูนย์กลาง ${d} ซม. มีพื้นที่ประมาณเท่าใด (ใช้ π ≈ 3.14)`, numC(Av, A),
      [numC(PI_314 * d * d, A), numC(PI_314 * d, A), numC(Av / 2, A), numC(2 * Av, A)],
      { text: 'ต้องเปลี่ยนเส้นผ่านศูนย์กลางเป็นรัศมีก่อน: r = d ÷ 2', tex: [`r = \\frac{${d}}{2} = ${d / 2}`, `A = \\pi r^2 = 3.14 \\times ${d / 2}^2 = ${texNumber(Av, 2)}\\;\\text{ตร.ซม.}`] })
  },
  // Diameter from circumference given in π
  (rng) => {
    const d = pick(rng, [6, 8, 10, 12, 18, 20, 24])
    const out = calculateDiameterFromCircumference(d * Math.PI)
    return assemble(rng, `d-c-${d}`, 'radius', `วงกลมมีความยาวเส้นรอบวง ${d}π ซม. เส้นผ่านศูนย์กลางยาวเท่าใด`, numC(out, L),
      [numC(out / 2, L), numC(out * 2, L), piC(out, L), numC(out + 2, L)],
      { text: 'จาก C = πd จะได้ d = C ÷ π', tex: [`d = \\frac{C}{\\pi} = \\frac{${d}\\pi}{\\pi} = ${formatNumber(out)}\\;\\text{ซม.}`] })
  },
  // Radius from area given in π
  (rng) => {
    const r = pick(rng, [3, 4, 5, 6, 7, 8, 9, 10, 12])
    const out = calculateRadiusFromArea(r * r * Math.PI)
    return assemble(rng, `r-a-${r}`, 'radius', `วงกลมมีพื้นที่ ${r * r}π ตร.ซม. รัศมียาวเท่าใด`, numC(out, L),
      [numC(r * r, L), numC(2 * r, L), numC((r * r) / 2, L), numC(r + 1, L)],
      { text: 'จาก A = πr² หาร π แล้วถอดรากที่สอง', tex: [`r^2 = \\frac{${r * r}\\pi}{\\pi} = ${r * r}`, `r = \\sqrt{${r * r}} = ${formatNumber(out)}\\;\\text{ซม.}`] })
  },
  // Radius ↔ diameter basic
  (rng) => {
    const d = pick(rng, [9, 13, 15, 17, 21, 25])
    return assemble(rng, `r-d-${d}`, 'radius', `เส้นผ่านศูนย์กลางของวงกลมยาว ${d} ซม. รัศมียาวเท่าใด`, numC(d / 2, L),
      [numC(d * 2, L), numC(d, L), numC(d / 4, L), numC(d / 2 + 1, L)],
      { text: 'รัศมีเป็นครึ่งหนึ่งของเส้นผ่านศูนย์กลาง', tex: [`r = \\frac{d}{2} = \\frac{${d}}{2} = ${texNumber(d / 2)}\\;\\text{ซม.}`] })
  },
  // Arc length (exact, integer coefficient)
  (rng) => {
    const [r, t] = pick(rng, [[6, 60], [9, 120], [12, 90], [4, 90], [10, 72], [18, 40], [3, 120], [8, 45]] as const)
    const k = calculateArcLength(r, t, 1)
    return assemble(rng, `arc-${r}-${t}`, 'arc', `วงกลมรัศมี ${r} ซม. มุมที่จุดศูนย์กลาง ${t}° ส่วนโค้งที่รองรับมุมนี้ยาวเท่าใด`, piC(k, L),
      [piC(k / 2, L), piC(calculateSectorArea(r, t, 1), L), piC(2 * k, L), piC(k + 1, L)],
      { text: 'ส่วนโค้งคือสัดส่วน θ/360° ของเส้นรอบวง', tex: [`L = \\frac{${t}^\\circ}{360^\\circ} \\times 2\\pi(${r}) = ${texPiMultiple(k)}\\;\\text{ซม.}`] })
  },
  // Sector area (exact)
  (rng) => {
    const [r, t] = pick(rng, [[6, 60], [6, 120], [4, 90], [10, 36], [12, 30], [3, 80], [8, 45], [9, 40]] as const)
    const k = calculateSectorArea(r, t, 1)
    return assemble(rng, `sec-${r}-${t}`, 'sector', `เซกเตอร์ของวงกลมรัศมี ${r} ซม. มีมุมที่จุดศูนย์กลาง ${t}° มีพื้นที่เท่าใด`, piC(k, A),
      [piC(calculateArcLength(r, t, 1), A), piC(2 * k, A), piC(k / 2, A), piC(r * r, A)],
      { text: 'พื้นที่เซกเตอร์คือสัดส่วน θ/360° ของพื้นที่วงกลม', tex: [`S = \\frac{${t}^\\circ}{360^\\circ} \\times \\pi(${r})^2 = ${texPiMultiple(k)}\\;\\text{ตร.ซม.}`] })
  },
  // Sector area 3.14, quarter/half circle
  (rng) => {
    const r = pick(rng, [10, 20, 4, 6])
    const t = pick(rng, [90, 180])
    const S = calculateSectorArea(r, t, PI_314)
    const name = t === 90 ? 'หนึ่งในสี่วงกลม' : 'ครึ่งวงกลม'
    return assemble(rng, `sec314-${r}-${t}`, 'sector', `รูป${name}รัศมี ${r} ซม. มีพื้นที่ประมาณเท่าใด (ใช้ π ≈ 3.14)`, numC(S, A),
      [numC(S * 2, A), numC(S / 2, A), numC(calculateArcLength(r, t, PI_314), A), numC(S + 10, A)],
      { text: `${name}คือเซกเตอร์ที่มีมุม ${t}°`, tex: [`S = \\frac{${t}}{360} \\times 3.14 \\times ${r}^2 = ${texNumber(S, 2)}\\;\\text{ตร.ซม.}`] })
  },
  // Central angle from arc length
  (rng) => {
    const [r, t] = pick(rng, [[6, 60], [9, 40], [12, 30], [5, 72], [10, 90], [4, 135], [3, 120]] as const)
    const k = calculateArcLength(r, t, 1)
    const out = calculateCentralAngleFromArcLength(r, k * Math.PI)
    return assemble(rng, `ang-${r}-${t}`, 'arc', `ส่วนโค้งยาว ${formatNumber(k, 4)}π ซม. บนวงกลมรัศมี ${r} ซม. รองรับมุมที่จุดศูนย์กลางกี่องศา`, degC(out),
      [degC(out / 2), degC(out * 2), degC(180 - out), degC(out + 15)],
      { text: 'ย้ายข้างสูตรส่วนโค้ง θ = (L ÷ 2πr) × 360°', tex: [`\\theta = \\frac{${texPiMultiple(k)}}{2\\pi(${r})} \\times 360^\\circ = ${texNumber(out)}^\\circ`] })
  },
  // Inscribed angle from central angle
  (rng) => {
    const t = pick(rng, [50, 70, 80, 100, 110, 130, 140, 160])
    const out = calculateInscribedAngle(t)
    return assemble(rng, `ins-${t}`, 'theorem', `มุม AOB ที่จุดศูนย์กลางมีขนาด ${t}° และ P เป็นจุดบนส่วนโค้งใหญ่ มุม APB มีขนาดเท่าใด`, degC(out),
      [degC(t), degC(2 * t), degC(180 - t), degC(90 - out)],
      { text: 'มุมในส่วนโค้งเป็นครึ่งหนึ่งของมุมที่จุดศูนย์กลางที่รองรับด้วยส่วนโค้งเดียวกัน', tex: [`\\angle APB = \\frac{${t}^\\circ}{2} = ${texNumber(out)}^\\circ`] })
  },
  // Central angle from inscribed angle
  (rng) => {
    const a = pick(rng, [25, 35, 40, 55, 65, 70])
    return assemble(rng, `ins-rev-${a}`, 'theorem', `มุมในส่วนโค้ง APB มีขนาด ${a}° มุมที่จุดศูนย์กลาง AOB ที่รองรับด้วยส่วนโค้ง AB เดียวกันมีขนาดเท่าใด`, degC(2 * a),
      [degC(a / 2), degC(a), degC(180 - a), degC(90 + a)],
      { text: 'มุมที่จุดศูนย์กลางเป็นสองเท่าของมุมในส่วนโค้ง', tex: [`\\angle AOB = 2 \\times ${a}^\\circ = ${2 * a}^\\circ`] })
  },
  // Angle in a semicircle
  (rng) => {
    return assemble(rng, 'semi', 'theorem', 'AB เป็นเส้นผ่านศูนย์กลางของวงกลม และ P เป็นจุดบนวงกลม (P ไม่ใช่ A หรือ B) มุม APB มีขนาดเท่าใด', degC(90),
      [degC(180), degC(45), degC(60), degC(120)],
      { text: 'มุมในครึ่งวงกลมเป็นมุมฉากเสมอ เพราะมุมที่จุดศูนย์กลางเป็น 180°', tex: ['\\angle APB = \\frac{180^\\circ}{2} = 90^\\circ'] })
  },
  // Tangent ⟂ radius
  (rng) => {
    return assemble(rng, 'tangent', 'theorem', 'เส้นตรง ℓ สัมผัสวงกลมที่จุด A และ O เป็นจุดศูนย์กลาง มุมระหว่าง OA กับ ℓ มีขนาดเท่าใด', degC(90),
      [degC(180), degC(45), degC(60), degC(0)],
      { text: 'รัศมีที่ลากไปยังจุดสัมผัสตั้งฉากกับเส้นสัมผัสเสมอ', tex: ['OA \\perp \\ell'] })
  },
  // Scaling: radius ×k → area ×k²
  (rng) => {
    const k = pick(rng, [2, 3, 4])
    return assemble(rng, `scale-a-${k}`, 'area', `ถ้ารัศมีของวงกลมเพิ่มขึ้นเป็น ${k} เท่า พื้นที่จะเพิ่มขึ้นเป็นกี่เท่า`, { tex: `${k * k}`, unit: 'เท่า' },
      [{ tex: `${k}`, unit: 'เท่า' }, { tex: `${2 * k}`, unit: 'เท่า' }, { tex: `${k * k * k}`, unit: 'เท่า' }, { tex: `${k + 2}`, unit: 'เท่า' }, { tex: `${k * k + k}`, unit: 'เท่า' }],
      { text: 'พื้นที่แปรผันตามกำลังสองของรัศมี', tex: [`\\pi(${k}r)^2 = ${k * k}\\pi r^2`] })
  },
  // Scaling: radius ×k → circumference ×k
  (rng) => {
    const k = pick(rng, [2, 3, 5])
    return assemble(rng, `scale-c-${k}`, 'circumference', `ถ้ารัศมีของวงกลมเพิ่มขึ้นเป็น ${k} เท่า ความยาวเส้นรอบวงจะเพิ่มขึ้นเป็นกี่เท่า`, { tex: `${k}`, unit: 'เท่า' },
      [{ tex: `${k * k}`, unit: 'เท่า' }, { tex: `${2 * k}`, unit: 'เท่า' }, { tex: `${k + 1}`, unit: 'เท่า' }, { tex: `${k * k * k}`, unit: 'เท่า' }],
      { text: 'เส้นรอบวงแปรผันตรงกับรัศมี', tex: [`2\\pi(${k}r) = ${k}(2\\pi r)`] })
  },
]

/** A round of `count` questions, each from a different generator, in random order. */
export function buildQuiz(rng: Rng, count = 10): Question[] {
  return shuffle(rng, GENERATORS).slice(0, Math.min(count, GENERATORS.length)).map((g) => g(rng))
}
