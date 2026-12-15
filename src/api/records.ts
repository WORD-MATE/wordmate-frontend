import { request } from '@/lib/api'
import type { CursorPage, CursorParams, StudyDirection, StudyMode, StudySource } from '@/api/types'

export type RecordSummary = {
  recordId: string
  pack: { packId: string | null; name: string | null }
  source: StudySource
  mode: StudyMode
  direction: StudyDirection
  correctCount: number
  wrongCount: number
  accuracy: number | null
  completedAt: string
}

export type RecordItem = {
  index: number
  wordId: string
  english: string
  meanings: string[]
  correct: boolean | null
  known: boolean | null
  userAnswer: string | null
}

export type RecordDetail = RecordSummary & {
  knownCount: number | null
  unknownCount: number | null
  items: RecordItem[]
}

export const getRecords = (params?: CursorParams & { date?: string }) =>
  request<CursorPage<RecordSummary>>({ method: 'GET', url: '/records', params })

export const getRecord = (recordId: string) =>
  request<RecordDetail>({ method: 'GET', url: `/records/${recordId}` })
