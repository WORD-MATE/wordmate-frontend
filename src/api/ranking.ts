import { request } from '@/lib/api'
import type { CursorParams, RankingPeriod, RankingScope, UserSummary } from '@/api/types'

export type RankingEntry = {
  rank: number
  user: UserSummary
  xp: number
}

export type RankingParams = CursorParams & {
  period?: RankingPeriod
  scope?: RankingScope
}

export type RankingResponse = {
  items: RankingEntry[]
  nextCursor: string | null
  available: boolean
  updatedAt: string | null
}

export type MyRank = {
  rank: number | null
  topPercent: number | null
  xp: number
  gapToNext: number | null
  change: number | null
  rankingPublic: boolean
}

export const getRanking = (params?: RankingParams) =>
  request<RankingResponse>({ method: 'GET', url: '/ranking', params })

export const getMyRank = (params?: Omit<RankingParams, keyof CursorParams>) =>
  request<MyRank>({ method: 'GET', url: '/ranking/me', params })
