import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import dailySun from '@/assets/daily-sun.png'
import { CheckIcon, CloseSmallIcon } from '@/components/icons/WordmateIcons'
import AnswerChoices from '@/pages/study/multiple-choice/AnswerChoices'
import StudyExitHeader from '@/pages/study/StudyExitHeader'
import StudyHeader from '@/pages/study/StudyHeader'
import {
  DAILY_QUIZ_XP,
  dailyQuiz,
  dailySentence,
  type DailyQuizQuestion,
} from '@/pages/daily/dailySentenceData'
import { paths } from '@/routes/paths'

export default function DailyQuizPage() {
  const navigate = useNavigate()
  const [index, setIndex] = useState(0)
  const [pickedIndex, setPickedIndex] = useState<number | null>(null)
  const [results, setResults] = useState<{ question: DailyQuizQuestion; correct: boolean }[]>([])
  const [finished, setFinished] = useState(false)

  const current = dailyQuiz[index]
  const correctCount = results.filter((result) => result.correct).length

  const answerIndex = current.choices.indexOf(current.answer)

  const pick = (choiceIndex: number) => {
    if (pickedIndex !== null) return
    setPickedIndex(choiceIndex)
    setResults((prev) => [...prev, { question: current, correct: choiceIndex === answerIndex }])
  }

  const goNext = () => {
    setPickedIndex(null)
    if (index + 1 >= dailyQuiz.length) {
      setFinished(true)
      return
    }
    setIndex((prev) => prev + 1)
  }

  if (finished) {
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
            {dailyQuiz.length}문제 중 {correctCount}문제를 맞혔어요
          </p>
          <p className="text-content pt-2 text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
            <span className="bg-gradient-to-b from-transparent from-62% to-[rgba(200,240,75,0.45)] to-62%">
              +{DAILY_QUIZ_XP} XP
            </span>
          </p>
          <p className="text-content-muted pt-1 text-[13px] leading-5 tracking-[-0.15px]">
            {dailySentence.streakDays + 1}일 연속 참여 중이에요
          </p>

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

  const answered = pickedIndex !== null
  const correct = pickedIndex === answerIndex

  return (
    <div className="bg-background min-h-dvh">
      <StudyHeader
        current={index + 1}
        total={dailyQuiz.length}
        onExit={() => navigate(paths.todaySentence)}
      />

      <section className="mx-auto flex w-full max-w-[560px] flex-col px-5 pb-16">
        <p>
          <span className="bg-brand text-content-on-accent inline-flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold">
            {current.badge}
          </span>
        </p>

        <h1 className="text-content pt-3 text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
          {current.prompt}
        </h1>

        <div className="pt-5">
          <AnswerChoices
            choices={current.choices}
            answerIndex={answerIndex}
            pickedIndex={pickedIndex}
            disabled={false}
            onPick={pick}
          />
        </div>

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
              <p className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                {current.explanation}
              </p>
            </div>

            <button
              type="button"
              onClick={goNext}
              className="bg-brand text-content-on-accent hover:bg-brand-strong mt-4 h-14 w-full rounded-md px-5 text-base leading-6 font-bold"
            >
              {index + 1 === dailyQuiz.length ? '결과 보기' : '다음'}
            </button>
          </div>
        )}
      </section>
    </div>
  )
}
