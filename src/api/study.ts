import { request } from '@/lib/api'
import type { StudyMode, StudySource } from '@/api/types'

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

export const getReviewSummary = () =>
  request<ReviewSummary>({ method: 'GET', url: '/study/review' })

export const getCurrentStudySession = () =>
  request<CurrentStudySession | null>({ method: 'GET', url: '/study/sessions/current' })

export const discardStudySession = (sessionId: string) =>
  request<void>({ method: 'DELETE', url: `/study/sessions/${sessionId}` })
