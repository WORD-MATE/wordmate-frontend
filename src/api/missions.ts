import { request } from '@/lib/api'
import type { XpResult } from '@/api/types'

export type MissionPeriod = 'DAILY' | 'WEEKLY'

export type MissionStatus = 'IN_PROGRESS' | 'CLAIMABLE' | 'CLAIMED' | 'EXPIRED'

export type Mission = {
  missionId: string
  period: MissionPeriod
  title: string
  progress: number
  target: number
  rewardXp: number
  status: MissionStatus
  expiresAt: string
}

export type MissionsResponse = {
  daily: Mission[]
  weekly: Mission[]
}

export const getMissions = () => request<MissionsResponse>({ method: 'GET', url: '/missions' })

export const claimMission = (missionId: string) =>
  request<{ xp: XpResult }>({ method: 'POST', url: `/missions/${missionId}/claim` })
