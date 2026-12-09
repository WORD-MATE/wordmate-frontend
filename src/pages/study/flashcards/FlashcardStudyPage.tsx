import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { discardStudySession } from '@/api/study'
import { VolumeIcon } from '@/components/icons/WordmateIcons'
import { useSpeakEnglish } from '@/hooks/useSpeakEnglish'
import Flashcard from '@/pages/study/flashcards/Flashcard'
import PauseStudyDialog from '@/pages/study/PauseStudyDialog'
import StudyExitHeader from '@/pages/study/StudyExitHeader'
import StudyHeader from '@/pages/study/StudyHeader'
import StudyRunNotice from '@/pages/study/StudyRunNotice'
import StudySessionResult from '@/pages/study/StudySessionResult'
import { questionEnglish } from '@/pages/study/studySession'
import { modeLabel } from '@/pages/study/studySettingsData'
import { useStudyRun } from '@/pages/study/useStudyRun'
import { wordPackDetailPath } from '@/routes/paths'

export default function FlashcardStudyPage() {
  const { packId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? ''
  const navigate = useNavigate()
  const { speak, canSpeak, unavailableTitle } = useSpeakEnglish()

  const run = useStudyRun(sessionId)
  const [flipped, setFlipped] = useState(false)
  const [paused, setPaused] = useState(false)

  const { answer, current, goNext, pending } = run
  const session = run.session

  const mark = useCallback(
    async (known: boolean) => {
      if (pending || !current) return
      const result = await answer({ known })
      if (result === null) return
      setFlipped(false)
      goNext()
    },
    [answer, current, goNext, pending],
  )

  useEffect(() => {
    if (run.finished || paused) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPaused(true)
        return
      }
      if (event.key === ' ' || event.key === 'Spacebar') {
        event.preventDefault()
        setFlipped((prev) => !prev)
        return
      }
      if (event.key === 'ArrowLeft') void mark(false)
      if (event.key === 'ArrowRight') void mark(true)
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [mark, paused, run.finished])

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
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <p className="text-content-muted text-[13px] leading-5 tracking-[-0.15px]">{caption}</p>
          <p className="text-content-muted text-[13px] leading-5 tracking-[-0.15px]">
            Space 뒤집기 · ← 몰라요 · → 알아요
          </p>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => speak(english)}
            disabled={!canSpeak}
            title={unavailableTitle}
            aria-label={english === '' ? '발음 듣기' : `${english} 발음 듣기`}
            className="hover:bg-background-subtle flex size-10 shrink-0 items-center justify-center rounded-md disabled:cursor-not-allowed disabled:opacity-40"
          >
            <VolumeIcon />
          </button>
        </div>

        {current && (
          <Flashcard
            question={current}
            direction={session.direction}
            flipped={flipped}
            onFlip={() => setFlipped((prev) => !prev)}
          />
        )}

        {run.answerError !== null && (
          <p role="status" className="text-alert pt-4 text-sm leading-[21px]">
            결과를 저장하지 못했어요. 다시 시도해주세요.
          </p>
        )}

        <div className="grid grid-cols-2 gap-2 pt-6">
          <button
            type="button"
            disabled={pending}
            onClick={() => void mark(false)}
            className="bg-background-subtle text-content enabled:hover:bg-background-disabled h-14 rounded-md px-5 text-base leading-6 font-bold disabled:cursor-not-allowed"
          >
            몰라요
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => void mark(true)}
            className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong h-14 rounded-md px-5 text-base leading-6 font-bold disabled:cursor-not-allowed"
          >
            알아요
          </button>
        </div>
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
