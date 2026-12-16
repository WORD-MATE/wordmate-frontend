import { request } from '@/lib/api'
import type { CursorPage, CursorParams, XpResult } from '@/api/types'

export type MorningKeyword = {
  index: number
  english: string
  meanings: string[]
  example: string | null
  highlight: { start: number; end: number } | null
}

export type MorningQuizType = 'FILL_BLANK' | 'MEANING' | 'QUESTION'

export type MorningQuiz = {
  index: number
  type: MorningQuizType
  question: string
  choices: string[] | null
  answers: string[]
  explanation: string | null
}

export type Morning = {
  date: string
  isFallback: boolean
  sentence: string
  translation: string
  keywords: MorningKeyword[]
  quizzes: MorningQuiz[]
  completed: boolean
  streak: { current: number } | null
}

export type MorningListItem = {
  date: string
  sentence: string
  completed: boolean
}

export type MorningQuizResult = {
  correctCount: number
  total: number
  results: { index: number; correct: boolean }[]
  xp: XpResult
  alreadyCompletedToday: boolean
  streak: { current: number; increased: boolean } | null
}

export type SaveMorningWordsResult = {
  packId: string
  saved: number
  skipped: number
}

export const getTodayMorning = () => request<Morning>({ method: 'GET', url: '/morning/today' })

export const getMorningByDate = (date: string) =>
  request<Morning>({ method: 'GET', url: `/morning/${date}` })

export const getMornings = (params?: CursorParams) =>
  request<CursorPage<MorningListItem>>({ method: 'GET', url: '/morning', params })

export const completeMorningQuiz = (date: string, answers: { index: number; answer: string }[]) =>
  request<MorningQuizResult>({
    method: 'POST',
    url: `/morning/${date}/quiz/complete`,
    data: { answers },
  })

export const saveMorningWords = (
  date: string,
  body: { keywordIndexes?: number[]; packId?: string; newPackName?: string } = {},
) =>
  request<SaveMorningWordsResult>({
    method: 'POST',
    url: `/morning/${date}/save-words`,
    data: body,
  })
