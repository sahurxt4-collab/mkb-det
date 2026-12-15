import { describe, expect, it } from 'vitest'
import { FORMULAS } from '../src/data/formulas'
import { GENERATORS, buildQuiz, seededRng } from '../src/data/questions'

describe('question bank', () => {
  it('every generator yields 4 distinct choices with a valid answer, for many seeds', () => {
    for (let seed = 1; seed <= 300; seed++) {
      GENERATORS.forEach((g, gi) => {
        const q = g(seededRng(seed * 31 + gi))
        expect(q.choices).toHaveLength(4)
        expect(new Set(q.choices.map((c) => c.tex)).size).toBe(4)
        expect(q.answerIndex).toBeGreaterThanOrEqual(0)
        expect(q.answerIndex).toBeLessThan(4)
        expect(q.choices.every((c) => !c.tex.includes('NaN') && !c.tex.includes('Infinity'))).toBe(true)
      })
    }
  })
  it('builds a quiz of unique generators', () => {
    const quiz = buildQuiz(seededRng(7), 10)
    expect(quiz).toHaveLength(10)
    expect(new Set(quiz.map((q) => q.id)).size).toBe(10)
  })
  it('a known question has the mathematically correct answer', () => {
    // Inscribed angle generator: answer must be half the central angle in the prompt.
    for (let s = 0; s < 50; s++) {
      const q = GENERATORS[11]!(seededRng(s))
      const t = Number(q.prompt.match(/(\d+)°/)![1])
      expect(q.choices[q.answerIndex]!.tex).toBe(`${t / 2}^\\circ`)
    }
  })
})

describe('formula explorer data', () => {
  it('every formula example solves with its initial samples in all pi modes', () => {
    for (const f of FORMULAS) {
      const s = { radius: 5, angle: 60, arcFraction: 25 }
      for (const sp of f.samples) s[sp.key] = sp.initial
      for (const pm of ['exact', 'approx314', 'mathPi'] as const) {
        const ex = f.example(s, pm, 2)
        expect(ex.steps.length).toBeGreaterThan(0)
        expect(ex.answerTex).not.toContain('—')
      }
    }
  })
  it('central-angle example round-trips the slider fraction', () => {
    const f = FORMULAS.find((x) => x.id === 'central-angle')!
    for (const pct of [5, 25, 50, 95]) {
      const ex = f.example({ radius: 7, angle: 0, arcFraction: pct }, 'exact', 2)
      expect(ex.answerTex).toContain(String((pct / 100) * 360))
    }
  })
})
