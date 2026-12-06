import { useCallback } from 'react'
import type { SoloAnswer } from '@/api/battles'
import { completeTodayChallenge, getTodayChallenge, startTodayChallenge } from '@/api/battles'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { xpBlockedLabel } from '@/pages/study/studySession'
import SoloQuiz from '@/pages/battle/solo/SoloQuiz'
import SoloResultCard from '@/pages/battle/solo/SoloResultCard'
import { challengeResultCaption } from '@/pages/battle/solo/soloRunData'

export default function ChallengeRun() {
  const today = useApiQuery('challenges/today', getTodayChallenge)
  const attempt = useApiMutation(startTodayChallenge)
  const complete = useApiMutation(completeTodayChallenge)

  const attemptId = attempt.data?.attemptId ?? null
  const result = complete.data

  const finish = useCallback(
    (answers: SoloAnswer[]) => {
      if (!attemptId) return
      void complete.run(attemptId, answers)
    },
    [attemptId, complete],
  )

  if (today.loading) {
    return <p className="text-content-secondary text-sm leading-[21px]">챌린지를 불러오는 중</p>
  }

  if (today.error || !today.data) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-error text-sm leading-[21px]">챌린지를 불러오지 못했어요.</p>
        <button
          type="button"
          onClick={today.reload}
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
        xp={result.xp.earned}
        xpNotice={
          result.xp.blockedReason === null
            ? null
            : (xpBlockedLabel[result.xp.blockedReason] ?? null)
        }
      />
    )
  }

  if (attempt.data) {
    return (
      <>
        <SoloQuiz
          questions={attempt.data.questions}
          timeLimitSec={today.data.timeLimitSec}
          promptLabel="알맞은 답을 고르세요"
          answerIndexes={attempt.data.questions.map(() => null)}
          pending={complete.pending}
          onFinish={finish}
        />
        {complete.error && (
          <p className="text-error pt-4 text-center text-[13px] leading-[19.5px]">
            결과를 저장하지 못했어요. 다시 시도해주세요.
          </p>
        )}
      </>
    )
  }

  const challenge = today.data

  return (
    <section
      aria-label="오늘의 챌린지"
      className="bg-background-card flex flex-col rounded-lg px-6 py-8"
    >
      <h2 className="text-content text-[22px] leading-[33px] font-extrabold tracking-[-0.66px]">
        오늘의 챌린지
      </h2>
      <p className="text-content-secondary pt-1.5 text-[15px] leading-[22.5px]">
        {`모두 같은 ${challenge.questionCount}문제 · 문항당 ${challenge.timeLimitSec}초 · 하루 1회`}
      </p>

      {challenge.participated && challenge.myResult && (
        <p className="text-content pt-5 text-[15px] leading-[22.5px] font-bold">
          {`오늘은 이미 참여했어요 · ${challengeResultCaption(
            challenge.myResult.score,
            challenge.myResult.correctCount,
            challenge.questionCount,
          )} · +${challenge.myResult.xp} XP`}
        </p>
      )}

      <div className="pt-7">
        <button
          type="button"
          onClick={() => void attempt.run()}
          disabled={challenge.participated || attempt.pending}
          className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold disabled:cursor-not-allowed"
        >
          {challenge.participated
            ? '오늘은 참여를 마쳤어요'
            : attempt.pending
              ? '여는 중'
              : '시작하기'}
        </button>
      </div>

      {attempt.error && (
        <p className="text-error pt-3 text-[13px] leading-[19.5px]">
          챌린지를 시작하지 못했어요. 잠시 뒤 다시 시도해 주세요.
        </p>
      )}
    </section>
  )
}
