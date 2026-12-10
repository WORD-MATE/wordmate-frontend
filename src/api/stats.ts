import { request } from '@/lib/api'
import type { StatsPeriod } from '@/api/types'

export type StatsSummary = {
  period: StatsPeriod
  studiedWordCount: number
  solvedCount: number
  correctCount: number
  accuracy: number | null
  series: { date: string; solvedCount: number; accuracy: number | null }[]
}

export type StreakInfo = {
  current: number
  best: number
  todayDone: boolean
}

export type StudyCalendar = {
  month: string
  days: { date: string; solvedCount: number }[]
}

export const getStatsSummary = (period: StatsPeriod) =>
  request<StatsSummary>({ method: 'GET', url: '/stats/summary', params: { period } })

export const getStreak = () => request<StreakInfo>({ method: 'GET', url: '/stats/streak' })

export const getStudyCalendar = (month: string) =>
  request<StudyCalendar>({ method: 'GET', url: '/stats/calendar', params: { month } })
