import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  completeStudySession,
  getStudySession,
  submitStudyAnswer,
  type StudyCompletion,
  type SubmitAnswerBody,
} from '@/api/study'
import { useApiQuery } from '@/hooks/useApiQuery'
import { asApiError, type ApiError } from '@/lib/apiError'
import type { StudyOutcome } from '@/pages/study/studySession'

const MAX_ELAPSED_MS = 3_600_000

export type AnswerInput = Omit<SubmitAnswerBody, 'index' | 'elapsedMs'>

export function useStudyRun(sessionId: string) {
  const query = useApiQuery(`study/sessions/${sessionId}`, () => getStudySession(sessionId))
  const session = query.data

  const restored = useMemo<StudyOutcome[]>(() => {
    if (!session) return []

    return session.answers
      .filter((answer) => answer.correct !== null || answer.known !== null)
      .map((answer) => {
        const question = session.questions.find((item) => item.index === answer.index)
        return question === undefined
          ? null
          : {
              index: answer.index,
              question,
              correct: answer.correct,
              known: answer.known,
              userAnswer: answer.userAnswer,
              correctAnswer: question.card,
            }
      })
      .filter((outcome): outcome is StudyOutcome => outcome !== null)
  }, [session])

  const restoredRef = useRef(restored)
  const [added, setAdded] = useState<StudyOutcome[] | null>(null)
  const [cursor, setCursor] = useState<number | null>(null)
  const [completion, setCompletion] = useState<StudyCompletion | null>(null)
  const [completeNonce, setCompleteNonce] = useState(0)
  const [answerError, setAnswerError] = useState<ApiError | null>(null)
  const [pending, setPending] = useState(false)
  const askedAtRef = useRef(0)
  const completingRef = useRef(false)

  useEffect(() => {
    restoredRef.current = restored
  }, [restored])

  const outcomes = added ?? restored
  const index = cursor ?? restored.length
  const total = session?.questions.length ?? 0
  const current = session?.questions[index] ?? null
  const finished = session !== null && index >= total

  useEffect(() => {
    askedAtRef.current = Date.now()
  }, [index])

  const answer = useCallback(
    async (input: AnswerInput) => {
      if (!session) return null
      const question = session.questions[cursor ?? restoredRef.current.length]
      if (!question) return null

      setPending(true)
      setAnswerError(null)

      try {
        const result = await submitStudyAnswer(session.sessionId, {
          ...input,
          index: question.index,
          elapsedMs: Math.min(MAX_ELAPSED_MS, Math.max(0, Date.now() - askedAtRef.current)),
        })

        setAdded((prev) => [
          ...(prev ?? restoredRef.current),
          {
            index: question.index,
            question,
            correct: result.correct,
            known: input.known ?? null,
            userAnswer: input.typedAnswer ?? null,
            correctAnswer: result.correctAnswer ?? question.card,
          },
        ])

        return result
      } catch (caught: unknown) {
        setAnswerError(asApiError(caught))
        return null
      } finally {
        setPending(false)
      }
    },
    [cursor, session],
  )

  const goNext = useCallback(() => {
    setCursor((prev) => (prev ?? restoredRef.current.length) + 1)
  }, [])

  useEffect(() => {
    if (!session || session.status !== 'IN_PROGRESS') return
    if (!finished || completion !== null || completingRef.current) return
    if (outcomes.length === 0) return

    completingRef.current = true
    completeStudySession(session.sessionId, 'FINISHED')
      .then(setCompletion)
      .catch((caught: unknown) => {
        completingRef.current = false
        setAnswerError(asApiError(caught))
      })
  }, [completeNonce, completion, finished, outcomes.length, session])

  const retryComplete = useCallback(() => {
    setAnswerError(null)
    setCompleteNonce((value) => value + 1)
  }, [])

  return {
    session,
    loading: query.loading,
    loadError: query.error,
    reload: query.reload,
    outcomes,
    index,
    total,
    current,
    finished,
    completion,
    answerError,
    pending,
    answer,
    goNext,
    retryComplete,
  }
}
