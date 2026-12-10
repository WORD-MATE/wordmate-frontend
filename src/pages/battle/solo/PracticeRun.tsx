import { useCallback, useRef } from 'react'
import type { PracticeSession, SoloAnswer } from '@/api/battles'
import { completePractice, startPractice } from '@/api/battles'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { questionTypePrompt } from '@/pages/battle/battleData'
import SoloQuiz from '@/pages/battle/solo/SoloQuiz'
import SoloResultCard from '@/pages/battle/solo/SoloResultCard'
import type { PracticeStartBody } from '@/pages/battle/solo/soloRunData'

type PracticeRunProps = {
  body: PracticeStartBody
}

export default function PracticeRun({ body }: PracticeRunProps) {
  const key = `practice/${body.packId}/${body.questionType}/${body.questionCount}/${body.timeLimitSec}`
  const startedRef = useRef<Promise<PracticeSession> | null>(null)
  const session = useApiQuery(key, () => {
    startedRef.current ??= startPractice(body)
    return startedRef.current
  })

  const restart = () => {
    startedRef.current = null
    session.reload()
  }
  const complete = useApiMutation(completePractice)

  const practiceId = session.data?.practiceId ?? null
  const result = complete.data

  const finish = useCallback(
    (answers: SoloAnswer[]) => {
      if (!practiceId) return
      void complete.run(practiceId, answers)
    },
    [complete, practiceId],
  )

  const retry = () => {
    complete.reset()
    restart()
  }

  if (session.loading) {
    return <p className="text-content-secondary text-sm leading-[21px]">문제를 준비하는 중</p>
  }

  if (session.error || !session.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-error text-sm leading-[21px]">연습을 시작하지 못했어요.</p>
        <button
          type="button"
          onClick={restart}
          className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
        >
          다시 시도
        </button>
      </div>
    )
  }

  if (result) {
    return (
      <SoloResultCard
        score={result.score}
        correctCount={result.correctCount}
        total={result.total}
        xp={null}
        xpNotice="연습 모드는 XP가 쌓이지 않아요"
        onRetry={retry}
      />
    )
  }

  return (
    <>
      <SoloQuiz
        key={session.data.practiceId}
        questions={session.data.questions}
        timeLimitSec={body.timeLimitSec}
        promptLabel={questionTypePrompt[body.questionType]}
        answerIndexes={session.data.questions.map((question) => question.answerIndex)}
        pending={complete.pending}
        failed={complete.error !== null}
        onFinish={finish}
      />
    </>
  )
}
