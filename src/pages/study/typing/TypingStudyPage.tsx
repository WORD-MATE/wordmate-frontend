import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { discardStudySession, type WordCard } from '@/api/study'
import { useSpeakEnglish } from '@/hooks/useSpeakEnglish'
import PauseStudyDialog from '@/pages/study/PauseStudyDialog'
import StudyExitHeader from '@/pages/study/StudyExitHeader'
import StudyFeedback from '@/pages/study/StudyFeedback'
import StudyHeader from '@/pages/study/StudyHeader'
import StudyPromptCard from '@/pages/study/StudyPromptCard'
import StudyRunNotice from '@/pages/study/StudyRunNotice'
import StudySessionResult from '@/pages/study/StudySessionResult'
import { cardText, questionEnglish } from '@/pages/study/studySession'
import { modeLabel, typingPlaceholder, typingPromptTitle } from '@/pages/study/studySettingsData'
import { useStudyRun } from '@/pages/study/useStudyRun'
import { wordPackDetailPath } from '@/routes/paths'

export default function TypingStudyPage() {
  const { packId = '' } = useParams()
  const [searchParams] = useSearchParams()
  const sessionId = searchParams.get('session') ?? ''
  const navigate = useNavigate()
  const { speak, canSpeak, unavailableTitle } = useSpeakEnglish()

  const run = useStudyRun(sessionId)
  const [typed, setTyped] = useState('')
  const [graded, setGraded] = useState<{ correct: boolean; answer: WordCard | null } | null>(null)
  const [paused, setPaused] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const { answer, current, goNext, pending } = run
  const session = run.session

  const submit = useCallback(async () => {
    if (graded !== null || pending || !current || typed.trim().length === 0) return
    const result = await answer({ typedAnswer: typed.trim() })
    if (result === null) return
    setGraded({ correct: result.correct === true, answer: result.correctAnswer })
  }, [answer, current, graded, pending, typed])

  const next = useCallback(() => {
    if (graded === null) return
    setGraded(null)
    setTyped('')
    goNext()
    inputRef.current?.focus()
  }, [goNext, graded])

  useEffect(() => {
    if (run.finished || paused) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setPaused(true)
        return
      }
      if (event.key !== 'Enter') return
      event.preventDefault()
      if (graded === null) void submit()
      else next()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [graded, next, paused, run.finished, submit])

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

  let inputStateClass = 'border-transparent text-content'
  if (graded?.correct === true) inputStateClass = 'border-content text-content'
  if (graded?.correct === false) inputStateClass = 'border-error text-error'

  const english = current === null ? '' : questionEnglish(current, session.direction)
  const answerText = graded?.answer ? cardText(graded.answer, session.direction) : ''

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
            Enter 확인 · 다음
          </p>
        </div>

        {current && (
          <>
            <StudyPromptCard
              title={typingPromptTitle(session.direction)}
              prompt={current.prompt}
              speakLabel={`${english} 발음 듣기`}
              canSpeak={canSpeak}
              unavailableTitle={unavailableTitle}
              onSpeak={() => speak(english)}
            />

            <div className="flex flex-col gap-2.5 pt-4">
              <input
                ref={inputRef}
                value={typed}
                readOnly={graded !== null}
                onChange={(event) => setTyped(event.target.value)}
                placeholder={typingPlaceholder(session.direction)}
                aria-label={typingPlaceholder(session.direction)}
                className={`bg-background-subtle placeholder:text-content-muted focus-visible:ring-content h-[60px] rounded-md border px-3.5 text-xl leading-[30px] font-bold outline-none focus-visible:ring-2 ${inputStateClass}`}
              />

              {graded?.correct === false && answerText !== '' && (
                <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
                  정답 <span className="text-content font-bold">{answerText}</span>
                </p>
              )}
            </div>

            {run.answerError !== null && (
              <p role="status" className="text-alert pt-4 text-sm leading-[21px]">
                답안을 제출하지 못했어요. 다시 시도해주세요.
              </p>
            )}

            {graded === null ? (
              <div className="pt-6">
                <button
                  type="button"
                  onClick={() => void submit()}
                  disabled={pending || typed.trim().length === 0}
                  className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-subtle disabled:text-content-muted h-14 w-full rounded-md px-5 text-base leading-6 font-bold disabled:cursor-not-allowed"
                >
                  {pending ? '확인 중' : '확인'}
                </button>
              </div>
            ) : (
              <StudyFeedback correct={graded.correct} onNext={next} />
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
