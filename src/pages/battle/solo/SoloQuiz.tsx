import { useCallback, useEffect, useRef, useState } from 'react'
import type { SoloAnswer, SoloQuestion } from '@/api/battles'
import AnswerChoices from '@/pages/study/multiple-choice/AnswerChoices'

type SoloQuizProps = {
  questions: SoloQuestion[]
  timeLimitSec: number
  promptLabel: string
  answerIndexes: (number | null)[]
  pending: boolean
  failed: boolean
  onFinish: (answers: SoloAnswer[]) => void
}

export default function SoloQuiz({
  questions,
  timeLimitSec,
  promptLabel,
  answerIndexes,
  pending,
  failed,
  onFinish,
}: SoloQuizProps) {
  const [index, setIndex] = useState(0)
  const [pickedIndex, setPickedIndex] = useState<number | null>(null)
  const [seconds, setSeconds] = useState(timeLimitSec)
  const [answers, setAnswers] = useState<SoloAnswer[]>([])
  const askedAtRef = useRef(0)
  const elapsedRef = useRef<number | null>(null)
  const finishedRef = useRef(false)

  const current = questions[index]
  const done = index >= questions.length

  useEffect(() => {
    askedAtRef.current = Date.now()
  }, [index])

  const advance = useCallback(() => {
    const question = questions[index]
    if (!question) return

    const elapsedMs = elapsedRef.current ?? timeLimitSec * 1000
    elapsedRef.current = null
    setAnswers((prev) => [...prev, { index: question.index, choiceIndex: pickedIndex, elapsedMs }])
    setPickedIndex(null)
    setSeconds(timeLimitSec)
    setIndex((prev) => prev + 1)
  }, [index, pickedIndex, questions, timeLimitSec])

  useEffect(() => {
    if (done) return
    const timer = window.setInterval(() => setSeconds((prev) => Math.max(0, prev - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [done, index])

  useEffect(() => {
    if (done || seconds > 0) return
    const timer = window.setTimeout(advance, 600)
    return () => window.clearTimeout(timer)
  }, [advance, done, seconds])

  useEffect(() => {
    if (!done || finishedRef.current || answers.length === 0) return
    finishedRef.current = true
    onFinish(answers)
  }, [answers, done, onFinish])

  if (questions.length === 0) {
    return (
      <p className="text-content-secondary text-center text-[15px] leading-[22.5px]">
        풀 수 있는 문항이 없어요.
      </p>
    )
  }

  if (done) {
    if (failed && !pending) {
      return (
        <div className="flex flex-col items-center gap-3">
          <p className="text-error text-center text-[15px] leading-[22.5px]">
            결과를 저장하지 못했어요. 다시 시도해주세요.
          </p>
          <button
            type="button"
            onClick={() => onFinish(answers)}
            className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 items-center justify-center rounded-md px-6 text-[15px] leading-[22.5px] font-bold"
          >
            결과 다시 보내기
          </button>
        </div>
      )
    }

    return (
      <p className="text-content-secondary text-center text-[15px] leading-[22.5px]">
        {pending ? '결과를 계산하는 중' : '결과를 기다리는 중'}
      </p>
    )
  }

  const timePercent = (seconds / timeLimitSec) * 100

  const pick = (choiceIndex: number) => {
    if (pickedIndex !== null || seconds === 0) return
    elapsedRef.current = askedAtRef.current === 0 ? 0 : Date.now() - askedAtRef.current
    setPickedIndex(choiceIndex)
    setSeconds(0)
  }

  return (
    <div className="flex min-w-0 flex-col">
      <div className="flex items-center gap-3 pb-6">
        <span className="bg-brand text-content-on-accent flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
          Q{index + 1}/{questions.length}
        </span>

        <div
          role="progressbar"
          aria-label="남은 시간"
          aria-valuemin={0}
          aria-valuemax={timeLimitSec}
          aria-valuenow={seconds}
          className="bg-background-disabled h-2 flex-1 overflow-clip rounded-xs"
        >
          <div
            className="bg-brand h-full transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
            style={{ width: `${timePercent}%` }}
          />
        </div>

        <span
          aria-hidden="true"
          className="text-content min-w-7 text-right text-[20px] leading-[30px] font-extrabold tracking-[-0.15px]"
        >
          {seconds}
        </span>
      </div>

      <div className="bg-background-card flex flex-col items-center justify-center gap-2.5 rounded-lg px-6 py-12">
        <p className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
          {promptLabel}
        </p>
        <p className="text-content text-center text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
          {current.prompt}
        </p>
      </div>

      <div className="pt-4">
        <AnswerChoices
          choices={current.choices}
          answerIndex={answerIndexes[index] ?? null}
          pickedIndex={pickedIndex}
          disabled={seconds === 0}
          onPick={pick}
        />
      </div>

      <p className="text-content-secondary pt-4 text-center text-[15px] leading-[23px] tracking-[-0.15px]">
        정답을 고르세요. 고른 뒤에는 바꿀 수 없어요.
      </p>
    </div>
  )
}
