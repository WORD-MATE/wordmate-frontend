import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { completeMorningQuiz, getTodayMorning, type MorningQuizResult } from '@/api/morning'
import dailySun from '@/assets/daily-sun.png'
import { CheckIcon, CloseSmallIcon } from '@/components/icons/WordmateIcons'
import { useApiQuery } from '@/hooks/useApiQuery'
import AnswerChoices from '@/pages/study/multiple-choice/AnswerChoices'
import StudyExitHeader from '@/pages/study/StudyExitHeader'
import StudyHeader from '@/pages/study/StudyHeader'
import { isQuizAnswerCorrect, quizAnswerIndex, quizBadge } from '@/pages/daily/dailySentenceData'
import { paths } from '@/routes/paths'

export default function DailyQuizPage() {
  const navigate = useNavigate()
  const morningQuery = useApiQuery('morning/today', getTodayMorning)
  const morning = morningQuery.data

  const [index, setIndex] = useState(0)
  const [pickedIndex, setPickedIndex] = useState<number | null>(null)
  const [typed, setTyped] = useState('')
  const [given, setGiven] = useState<{ answer: string; correct: boolean } | null>(null)
  const [answers, setAnswers] = useState<{ index: number; answer: string }[]>([])
  const [result, setResult] = useState<MorningQuizResult | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  if (morningQuery.loading) {
    return (
      <p role="status" className="text-content-muted py-20 text-center text-sm">
        퀴즈를 불러오고 있어요
      </p>
    )
  }

  if (!morning || morning.quizzes.length === 0) {
    return (
      <section className="mx-auto flex w-full max-w-[560px] flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-content text-xl font-bold">풀 수 있는 퀴즈가 없어요</h1>
        <Link to={paths.todaySentence} className="text-content font-semibold underline">
          오늘의 문장으로
        </Link>
      </section>
    )
  }

  const quizzes = morning.quizzes
  const current = quizzes[Math.min(index, quizzes.length - 1)]
  const choices = current.choices ?? []
  const multipleChoice = choices.length > 0

  const submit = async (collected: { index: number; answer: string }[]) => {
    setSubmitting(true)
    setSubmitError(null)

    try {
      setResult(await completeMorningQuiz(morning.date, collected))
    } catch {
      setSubmitError('결과를 저장하지 못했어요. 다시 시도해주세요.')
    } finally {
      setSubmitting(false)
    }
  }

  const record = (answer: string) => {
    setGiven({ answer, correct: isQuizAnswerCorrect(current, answer) })
    setAnswers((prev) => [...prev, { index: current.index, answer }])
  }

  const pick = (choiceIndex: number) => {
    if (given !== null) return
    setPickedIndex(choiceIndex)
    record(choices[choiceIndex] ?? '')
  }

  const submitTyped = () => {
    const trimmed = typed.trim()
    if (given !== null || trimmed === '') return
    record(trimmed)
  }

  const goNext = () => {
    if (index + 1 >= quizzes.length) {
      void submit(answers)
      return
    }
    setPickedIndex(null)
    setTyped('')
    setGiven(null)
    setIndex((prev) => prev + 1)
    inputRef.current?.focus()
  }

  if (result !== null) {
    const streakDays = result.streak?.current ?? morning.streak?.current ?? 0

    return (
      <div className="bg-background min-h-dvh">
        <StudyExitHeader />

        <section
          aria-label="퀴즈 결과"
          className="mx-auto flex w-full max-w-[560px] flex-col items-center px-5 py-24 text-center"
        >
          <span className="bg-background-card flex size-20 items-center justify-center rounded-lg">
            <img src={dailySun} alt="" aria-hidden="true" width={44} height={44} />
          </span>

          <h1 className="text-content pt-2 text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
            오늘의 문장 완료!
          </h1>
          <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
            {result.total}문제 중 {result.correctCount}문제를 맞혔어요
          </p>
          <p className="text-content pt-2 text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
            <span className="bg-gradient-to-b from-transparent from-62% to-[rgba(200,240,75,0.45)] to-62%">
              {result.xp.earned > 0 ? `+${result.xp.earned} XP` : 'XP 없음'}
            </span>
          </p>
          {streakDays > 0 && (
            <p className="text-content-muted pt-1 text-[13px] leading-5 tracking-[-0.15px]">
              {streakDays}일 연속 참여 중이에요
            </p>
          )}
          {result.alreadyCompletedToday && (
            <p className="text-content-muted pt-1 text-[13px] leading-5 tracking-[-0.15px]">
              오늘은 이미 풀어서 XP가 쌓이지 않았어요
            </p>
          )}

          <div className="flex w-full flex-col gap-2 pt-10">
            <Link
              to={paths.home}
              className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-14 items-center justify-center rounded-md px-5 text-base leading-6 font-bold"
            >
              홈으로
            </Link>
            <Link
              to={paths.todaySentence}
              className="bg-background-subtle text-content hover:bg-background-disabled flex h-14 items-center justify-center rounded-md px-5 text-base leading-6 font-bold"
            >
              문장 다시 보기
            </Link>
          </div>
        </section>
      </div>
    )
  }

  const answered = given !== null
  const correct = given?.correct === true
  const answerIndex =
    quizAnswerIndex(current) ?? (correct && pickedIndex !== null ? pickedIndex : null)

  return (
    <div className="bg-background min-h-dvh">
      <StudyHeader
        current={index + 1}
        total={quizzes.length}
        onExit={() => navigate(paths.todaySentence)}
      />

      <section className="mx-auto flex w-full max-w-[560px] flex-col px-5 pb-16">
        <p>
          <span className="bg-brand text-content-on-accent inline-flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold">
            {quizBadge[current.type]}
          </span>
        </p>

        <h1 className="text-content pt-3 text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
          {current.question}
        </h1>

        {multipleChoice ? (
          <div className="pt-5">
            <AnswerChoices
              choices={choices}
              answerIndex={answerIndex}
              pickedIndex={pickedIndex}
              disabled={submitting}
              onPick={pick}
            />
          </div>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault()
              submitTyped()
            }}
            className="flex flex-col gap-2.5 pt-5"
          >
            <input
              ref={inputRef}
              value={typed}
              readOnly={answered}
              onChange={(event) => setTyped(event.target.value)}
              placeholder="답을 적어주세요"
              aria-label="답을 적어주세요"
              className={`bg-background-subtle placeholder:text-content-muted focus-visible:ring-content h-[60px] rounded-md border px-3.5 text-xl leading-[30px] font-bold outline-none focus-visible:ring-2 ${
                answered
                  ? correct
                    ? 'border-content text-content'
                    : 'border-error text-error'
                  : 'text-content border-transparent'
              }`}
            />

            {!answered && (
              <button
                type="submit"
                disabled={typed.trim() === ''}
                className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted h-12 w-full rounded-md px-5 text-[15px] leading-[22.5px] font-bold disabled:cursor-not-allowed"
              >
                확인
              </button>
            )}

            {answered && !correct && (
              <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
                정답 <span className="text-content font-bold">{current.answers[0] ?? ''}</span>
              </p>
            )}
          </form>
        )}

        {answered && (
          <div className="flex flex-col pt-4">
            <div
              className={`flex flex-col gap-1 rounded-md px-4 py-3.5 ${
                correct ? 'bg-brand/15' : 'bg-error/10'
              }`}
            >
              <p
                className={`flex items-center gap-1.5 text-[13px] leading-[19.5px] font-bold ${
                  correct ? 'text-content' : 'text-error'
                }`}
              >
                <span
                  className={`flex size-[18px] items-center justify-center rounded-full ${
                    correct ? 'bg-brand' : 'bg-error'
                  }`}
                >
                  {correct ? <CheckIcon /> : <CloseSmallIcon />}
                </span>
                {correct ? '정답이에요' : '오답이에요'}
              </p>
              {current.explanation !== null && (
                <p className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                  {current.explanation}
                </p>
              )}
            </div>

            {submitError !== null && (
              <p role="status" className="text-alert pt-3 text-sm leading-[21px]">
                {submitError}
              </p>
            )}

            <button
              type="button"
              onClick={goNext}
              disabled={submitting}
              className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted mt-4 h-14 w-full rounded-md px-5 text-base leading-6 font-bold"
            >
              {index + 1 === quizzes.length ? (submitting ? '저장하는 중' : '결과 보기') : '다음'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
