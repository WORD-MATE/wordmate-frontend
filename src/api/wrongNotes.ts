import { request } from '@/lib/api'
import type { CursorPage, CursorParams, MemoryStatus } from '@/api/types'

export type WrongNoteQuestionType =
  | 'EN_TO_KO_CHOICE'
  | 'KO_TO_EN_CHOICE'
  | 'EN_TO_KO_TYPING'
  | 'KO_TO_EN_TYPING'

export type WrongNoteSource = 'STUDY' | 'BATTLE' | 'MORNING'

export type WrongNoteWord = {
  wordId: string
  english: string
  meanings: string[]
  example: string | null
  derivatives: string[]
  memoryStatus: MemoryStatus
  favorite: boolean
}

export type WrongNote = {
  wrongNoteId: string
  word: WrongNoteWord
  pack: { packId: string; name: string } | null
  questionType: WrongNoteQuestionType
  source: WrongNoteSource
  wrongCount: number
  consecutiveCorrect: number
  lastWrongAt: string
}

export type WrongNoteParams = CursorParams & {
  status?: 'ACTIVE' | 'GRADUATED'
  questionType?: WrongNoteQuestionType
  packId?: string
  source?: WrongNoteSource
  from?: string
  to?: string
  recordId?: string
  sort?: 'RECENT' | 'MOST_WRONG'
}

export const getWrongNotes = (params?: WrongNoteParams) =>
  request<CursorPage<WrongNote>>({ method: 'GET', url: '/wrong-notes', params })

export const graduateWrongNotes = (wrongNoteIds: string[]) =>
  request<{ graduated: number }>({
    method: 'POST',
    url: '/wrong-notes/graduate',
    data: { wrongNoteIds },
  })

export const deleteWrongNotes = (wrongNoteIds: string[]) =>
  request<{ deleted: number }>({
    method: 'POST',
    url: '/wrong-notes/delete',
    data: { wrongNoteIds },
  })
