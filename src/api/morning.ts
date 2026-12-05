import { request } from '@/lib/api'
import type { CursorPage, CursorParams } from '@/api/types'

export type MorningKeyword = {
  index: number
  english: string
  meanings: string[]
  example: string | null
  highlight: { start: number; end: number } | null
}

export type MorningQuiz = {
  index: number
  type: 'FILL_BLANK' | 'MEANING' | 'QUESTION'
  question: string
  choices: string[]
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

export const getTodayMorning = () => request<Morning>({ method: 'GET', url: '/morning/today' })

export const getMorningByDate = (date: string) =>
  request<Morning>({ method: 'GET', url: `/morning/${date}` })

export const getMornings = (params?: CursorParams) =>
  request<CursorPage<MorningListItem>>({ method: 'GET', url: '/morning', params })

export const completeMorningQuiz = (
  date: string,
  body: { answers: { index: number; answer: string }[] },
) =>
  request<{ correctCount: number }>({
    method: 'POST',
    url: `/morning/${date}/quiz/complete`,
    data: body,
  })

export const saveMorningWords = (date: string) =>
  request<{ packId: string; savedCount: number }>({
    method: 'POST',
    url: `/morning/${date}/save-words`,
  })
