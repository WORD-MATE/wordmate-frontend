import { request } from '@/lib/api'
import type { PackSummary, StudySource } from '@/api/types'

export type HomeMorning = {
  date: string
  sentence: string
  translation: string
  keywords: string[]
  completed: boolean
  isFallback: boolean
}

export type HomeContinueStudy = {
  sessionId: string
  source: StudySource
  packId: string | null
  packName: string
  answered: number
  total: number
}

export type HomeMission = {
  missionId: string
  title: string
  progress: number
  target: number
  status: string
}

export type HomeWeeklyRank = {
  rank: number | null
  topPercent: number | null
  xp: number
  change: number | null
}

export type HomeResponse = {
  morning: HomeMorning | null
  review: { dueCount: number } | null
  continueStudy: HomeContinueStudy | null
  streak: { current: number; best: number; todayDone: boolean } | null
  missions: HomeMission[] | null
  myWeeklyRank: HomeWeeklyRank | null
  recommendedPacks: PackSummary[]
}

export const getHome = () => request<HomeResponse>({ method: 'GET', url: '/home' })
