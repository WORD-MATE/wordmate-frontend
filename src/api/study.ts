import { request } from '@/lib/api'
import type { StudyDirection, StudyMode, StudySource, XpResult } from '@/api/types'

export type ReviewSummary = {
  dueCount: number
  completedToday: number
}

export type CurrentStudySession = {
  sessionId: string
  source: StudySource
  pack: { packId: string; name: string } | null
  mode: StudyMode
  answered: number
  total: number
  updatedAt: string
}

export type WordCard = {
  english: string
  meanings: string[]
}

export type StudyQuestion = {
  index: number
  wordId: string
  prompt: string
  derivatives: string[]
  choices: string[] | null
  answerIndex: number | null
  card: WordCard | null
}

export type StudyAnswer = {
  index: number
  correct: boolean | null
  known: boolean | null
  userAnswer: string | null
}

export type StudySessionDetail = {
  sessionId: string
  source: StudySource
  pack: { packId: string; name: string } | null
  mode: StudyMode
  direction: StudyDirection
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED'
  startedAt: string
  questions: StudyQuestion[]
  answers: StudyAnswer[]
}

export type QuestionCount = 10 | 20 | 30

export type StartStudyBody = {
  source: StudySource
  mode: StudyMode
  direction: StudyDirection
  shuffle: boolean
  packId?: string
  recordId?: string
  wordIds?: string[]
  questionCount?: QuestionCount | null
  force?: boolean
}

export type SubmitAnswerBody = {
  index: number
  elapsedMs: number
  choiceIndex?: number
  typedAnswer?: string
  known?: boolean
}

export type AnswerResult = {
  index: number
  correct: boolean | null
  correctAnswer: WordCard | null
  counted: boolean
}

export type StudyCompletion = {
  recordId: string
  correctCount: number
  wrongCount: number
  accuracy: number | null
  knownCount: number | null
  unknownCount: number | null
  xp: XpResult
  packCompleteBonus: boolean
  streak: { current: number; increased: boolean } | null
}

export const SESSION_EXISTS_CODE = 'STUDY_SESSION_EXISTS'

export const existingSessionId = (detail: unknown) => {
  if (!detail || typeof detail !== 'object') return null
  const { sessionId } = detail as { sessionId?: unknown }
  return typeof sessionId === 'string' ? sessionId : null
}

export const getReviewSummary = () =>
  request<ReviewSummary>({ method: 'GET', url: '/study/review' })

export const getCurrentStudySession = () =>
  request<CurrentStudySession | null>({ method: 'GET', url: '/study/sessions/current' })

export const startStudySession = (body: StartStudyBody) =>
  request<StudySessionDetail>({ method: 'POST', url: '/study/sessions', data: body })

export const getStudySession = (sessionId: string) =>
  request<StudySessionDetail>({ method: 'GET', url: `/study/sessions/${sessionId}` })

export const submitStudyAnswer = (sessionId: string, body: SubmitAnswerBody) =>
  request<AnswerResult>({
    method: 'POST',
    url: `/study/sessions/${sessionId}/answers`,
    data: body,
  })

export const completeStudySession = (sessionId: string, reason: 'FINISHED' | 'QUIT') =>
  request<StudyCompletion>({
    method: 'POST',
    url: `/study/sessions/${sessionId}/complete`,
    data: { reason },
  })

export const discardStudySession = (sessionId: string) =>
  request<void>({ method: 'DELETE', url: `/study/sessions/${sessionId}` })
