import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { discardStudySession } from '@/api/study'
import { useSpeakEnglish } from '@/hooks/useSpeakEnglish'
import AnswerChoices from '@/pages/study/multiple-choice/AnswerChoices'
import PauseStudyDialog from '@/pages/study/PauseStudyDialog'
import StudyExitHeader from '@/pages/study/StudyExitHeader'
import StudyFeedback from '@/pages/study/StudyFeedback'
import StudyHeader from '@/pages/study/StudyHeader'
import StudyPromptCard from '@/pages/study/StudyPromptCard'
import StudyRunNotice from '@/pages/study/StudyRunNotice'
import StudySessionResult from '@/pages/study/StudySessionResult'
import { questionAnswerText, questionEnglish } from '@/pages/study/studySession'
import { choicePromptTitle, modeLabel } from '@/pages/study/studySettingsData'
import { useStudyRun } from '@/pages/study/useStudyRun'
import { wordPackDetailPath } from '@/routes/paths'

export default function MultipleChoiceStudyPage() {
  const { packId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? ''
  const navigate = useNavigate()
  const { speak, canSpeak, unavailableTitle } = useSpeakEnglish()

  const run = useStudyRun(sessionId)
  const [pickedIndex, setPickedIndex] = useState<number | null>(null)
  const [paused, setPaused] = useState(false)

  const { current, answer, goNext, pending } = run
  const session = run.session

  const pick = useCallback(
    async (choiceIndex: number) => {
      if (pickedIndex !== null || pending || !current) return
      setPickedIndex(choiceIndex)
      const result = await answer({ choiceIndex })
      if (result === null) setPickedIndex(null)
    },
    [answer, current, pending, pickedIndex],
  )

  const next = useCallback(() => {
    if (pickedIndex === null) return
    setPickedIndex(null)
    goNext()
  }, [goNext, pickedIndex])

  useEffect(() => {
    if (run.finished || paused) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPaused(true)
        return
      }
      if (event.key === 'Enter') {
        next()
        return
      }
      const choiceIndex = Number(event.key) - 1
      const choices = current?.choices ?? []
      if (choiceIndex >= 0 && choiceIndex < choices.length) void pick(choiceIndex)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [current, next, paused, pick, run.finished])

  if (sessionId === '') {
    return <StudyRunNotice title="학습 정보가 없어요" packId={packId} toSettings />
  }

  if (run.loading) {
    return (
      <p role="status" className="text-content-muted py-20 text-center text-sm">
        학습을 불러오고 있어요
      </p>
    )
  }

  if (!session) {
    return <StudyRunNotice title="학습을 찾을 수 없어요" packId={packId} toSettings />
  }

  const caption = `${session.pack?.name ?? '단어 학습'} · ${modeLabel[session.mode]}`

  if (run.finished) {
    return (
      <div className="bg-background min-h-dvh">
        <StudyExitHeader />
        <StudySessionResult
          caption={caption}
          packId={packId}
          mode={session.mode}
          direction={session.direction}
          outcomes={run.outcomes}
          completion={run.completion}
          saveFailed={run.answerError !== null}
          onRetrySave={run.retryComplete}
        />
      </div>
    )
  }

  const english = current === null ? '' : questionEnglish(current, session.direction)

  return (
    <div className="bg-background min-h-dvh">
      <StudyHeader
        current={Math.min(run.index + 1, run.total)}
        total={run.total}
        onExit={() => setPaused(true)}
      />

      <div className="mx-auto flex w-full max-w-[560px] flex-col px-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 pb-6">
          <p className="text-content-muted text-[13px] leading-5 tracking-[-0.15px]">{caption}</p>
          <p className="text-content-muted text-[13px] leading-5 tracking-[-0.15px]">
            1~4 고르기 · Enter 다음
          </p>
        </div>

        {current && (
          <>
            <StudyPromptCard
              title={choicePromptTitle(session.direction)}
              prompt={current.prompt}
              speakLabel={`${english} 발음 듣기`}
              canSpeak={canSpeak}
              unavailableTitle={unavailableTitle}
              onSpeak={() => speak(english)}
            />

            <div className="pt-4">
              <AnswerChoices
                choices={current.choices ?? []}
                answerIndex={current.answerIndex}
                pickedIndex={pickedIndex}
                disabled={pending}
                onPick={(choiceIndex) => void pick(choiceIndex)}
              />
            </div>

            {run.answerError !== null && (
              <p role="status" className="text-alert pt-4 text-sm leading-[21px]">
                답안을 제출하지 못했어요. 다시 선택해주세요.
              </p>
            )}

            {pickedIndex !== null && run.answerError === null && (
              <StudyFeedback
                correct={pickedIndex === current.answerIndex}
                detail={
                  pickedIndex === current.answerIndex
                    ? undefined
                    : `정답 ${questionAnswerText(current, session.direction)}`
                }
                onNext={next}
              />
            )}
          </>
        )}
      </div>

      {paused && (
        <PauseStudyDialog
          solvedCount={run.outcomes.length}
          onResume={() => setPaused(false)}
          onStop={() => {
            if (run.outcomes.length === 0) void discardStudySession(sessionId).catch(() => {})
            navigate(wordPackDetailPath(packId))
          }}
        />
      )}
    </div>
  )
}
