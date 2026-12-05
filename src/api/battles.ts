import { request } from '@/lib/api'
import type { CursorParams } from '@/api/types'

export type BattleOutcome = 'WIN' | 'DRAW' | 'LOSE' | 'LEFT' | 'WIN_BY_FORFEIT'

export type BattleHistoryItem = {
  battleId: string
  finishedAt: string
  packName: string
  participantCount: number
  rank: number
  score: number
  outcome: BattleOutcome
}

export type BattleHistoryResponse = {
  items: BattleHistoryItem[]
  nextCursor: string | null
  summary: { total: number; winRate: number | null; avgAccuracy: number | null }
}

export const getBattleHistory = (params?: CursorParams) =>
  request<BattleHistoryResponse>({ method: 'GET', url: '/battles/history', params })

export const getTodayChallenge = () =>
  request<{
    date: string
    packName: string
    questionCount: number
    attempted: boolean
    bestScore: number | null
  }>({ method: 'GET', url: '/challenges/today' })

export const startTodayChallenge = () =>
  request<{ attemptId: string }>({ method: 'POST', url: '/challenges/today/attempt' })

export const startPractice = (body: { packId?: string; questionCount?: number }) =>
  request<{ practiceId: string }>({ method: 'POST', url: '/practice/sessions', data: body })
