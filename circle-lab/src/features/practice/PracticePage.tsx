import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Check, RefreshCw, Trophy, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { Tex } from '../../components/ui/Tex'
import { TOPIC_LABELS, buildQuiz, type Question } from '../../data/questions'

const QUIZ_LENGTH = 10
const BEST_KEY = 'circle-lab:best-score'

function readBest(): number {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

export default function PracticePage() {
  const [questions, setQuestions] = useState<Question[]>(() => buildQuiz(Math.random, QUIZ_LENGTH))
  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [answers, setAnswers] = useState<boolean[]>([])
  const [best, setBest] = useState(readBest)

  const done = index >= questions.length
  const q = questions[index]

  useEffect(() => {
    if (!done || score <= best) return
    setBest(score)
    try {
      localStorage.setItem(BEST_KEY, String(score))
    } catch {
      /* ignore */
    }
  }, [done, score, best])

  const choose = (i: number) => {
    if (picked !== null || !q) return
    setPicked(i)
    const correct = i === q.answerIndex
    if (correct) setScore((s) => s + 1)
    setAnswers((a) => [...a, correct])
  }
  const next = () => {
    setPicked(null)
    setIndex((i) => i + 1)
  }
  const restart = () => {
    setQuestions(buildQuiz(Math.random, QUIZ_LENGTH))
    setIndex(0)
    setPicked(null)
    setScore(0)
    setAnswers([])
  }

  // Keyboard: 1–4 to answer, Enter for next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      if (picked === null && ['1', '2', '3', '4'].includes(e.key)) choose(Number(e.key) - 1)
      else if (picked !== null && e.key === 'Enter') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader index="04" eyebrow="แบบฝึกหัด" title="ฝึกทำโจทย์วงกลม">
        สุ่มโจทย์ใหม่ทุกรอบ {QUIZ_LENGTH} ข้อ ตอบแล้วดูเฉลยพร้อมคำอธิบายทันที (กด 1–4 เพื่อเลือก, Enter เพื่อไปข้อต่อไป)
      </PageHeader>

      {/* Progress + score */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex flex-1 gap-1" aria-hidden>
          {questions.map((_, i) => (
            <span
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors ${
                i < answers.length ? (answers[i] ? 'bg-success' : 'bg-danger') : i === index ? 'bg-white/40' : 'bg-white/[0.08]'
              }`}
            />
          ))}
        </div>
        <p className="num shrink-0 text-sm text-fog-300" aria-live="polite">
          คะแนน <span className="text-white">{score}</span>/{questions.length}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!done && q ? (
          <motion.section
            key={q.id + index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="panel p-5 sm:p-7"
            aria-label={`ข้อที่ ${index + 1}`}
          >
            <p className="eyebrow mb-3">
              ข้อ {index + 1} · {TOPIC_LABELS[q.topic]}
            </p>
            <h2 className="text-lg leading-relaxed text-white sm:text-xl">{q.prompt}</h2>

            <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
              {q.choices.map((c, i) => {
                const isAnswer = i === q.answerIndex
                const isPicked = i === picked
                const state = picked === null ? 'idle' : isAnswer ? 'correct' : isPicked ? 'wrong' : 'muted'
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => choose(i)}
                      disabled={picked !== null}
                      className={`flex min-h-14 w-full items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                        state === 'idle'
                          ? 'border-white/[0.09] hover:border-accent/60 hover:bg-accent/[0.06]'
                          : state === 'correct'
                            ? 'border-success/60 bg-success/[0.1]'
                            : state === 'wrong'
                              ? 'border-danger/60 bg-danger/[0.1]'
                              : 'border-white/[0.05] opacity-45'
                      }`}
                    >
                      <span className="num grid h-6 w-6 shrink-0 place-items-center rounded-md border border-white/[0.12] text-xs text-fog-400">
                        {state === 'correct' ? <Check size={14} className="text-success" /> : state === 'wrong' ? <X size={14} className="text-danger" /> : i + 1}
                      </span>
                      <span className="text-[17px] text-white">
                        <Tex math={c.tex} />
                        {c.unit && <span className="ml-1.5 text-sm text-fog-400">{c.unit}</span>}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>

            <AnimatePresence>
              {picked !== null && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} transition={{ duration: 0.25 }} className="overflow-hidden">
                  <div className="mt-6 border-t border-white/[0.07] pt-5" role="status">
                    <p className={`text-sm font-medium ${picked === q.answerIndex ? 'text-success' : 'text-danger'}`}>
                      {picked === q.answerIndex ? 'ถูกต้อง!' : 'ยังไม่ถูก — ลองดูวิธีคิด'}
                    </p>
                    <p className="mt-1.5 text-sm text-fog-300">{q.explanation.text}</p>
                    <div className="mt-2 space-y-1 text-fog-100">
                      {q.explanation.tex.map((t) => (
                        <Tex key={t} block math={t} />
                      ))}
                    </div>
                    <div className="mt-5 flex justify-end">
                      <Button variant="primary" onClick={next} icon={<ArrowRight size={16} />} autoFocus>
                        {index + 1 < questions.length ? 'ข้อต่อไป' : 'ดูผลคะแนน'}
                      </Button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        ) : (
          <motion.section key="result" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="panel p-8 text-center" aria-label="ผลคะแนน">
            <Trophy size={36} strokeWidth={1.4} className="mx-auto text-amber" />
            <p className="num mt-4 text-5xl font-medium text-white">
              {score}
              <span className="text-2xl text-fog-500">/{questions.length}</span>
            </p>
            <p className="mt-3 text-fog-300">
              {score === questions.length ? 'ยอดเยี่ยม! ถูกทุกข้อ' : score >= questions.length * 0.7 ? 'เก่งมาก เข้าใจเรื่องวงกลมดีแล้ว' : 'ลองทบทวนสูตรในหน้า “สำรวจสูตร” แล้วทำใหม่อีกครั้ง'}
            </p>
            <p className="mt-1 text-xs text-fog-500">คะแนนสูงสุดของคุณ: {Math.max(best, score)}/{questions.length}</p>
            <Button variant="primary" className="mt-6" icon={<RefreshCw size={16} />} onClick={restart}>
              เริ่มใหม่ (สุ่มโจทย์ชุดใหม่)
            </Button>
          </motion.section>
        )}
      </AnimatePresence>

      {!done && (
        <div className="mt-4 flex justify-end">
          <Button variant="ghost" icon={<RefreshCw size={15} />} onClick={restart}>
            เริ่มใหม่
          </Button>
        </div>
      )}
    </div>
  )
}
