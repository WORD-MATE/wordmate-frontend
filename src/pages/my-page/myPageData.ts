export type BadgeTier = 'gold' | 'silver' | 'bronze' | 'top10'

export type RankingBadge = {
  id: string
  tier: BadgeTier
  name: string
  detail: string
}

export type ThemeMode = 'light' | 'dark' | 'system'

export const profile = {
  name: '한국',
  classroom: '2학년 2반 15번',
  streakDays: 7,
  weeklyRank: 23,
  battleWins: 1,
}

export const level = {
  value: 12,
  tier: '실버',
  totalXp: 2340,
  xpToNextLevel: 160,
  progressPercent: 58,
}

export const badgeTierLabel: Record<BadgeTier, string> = {
  gold: '금',
  silver: '은',
  bronze: '동',
  top10: '상위 10%',
}

export const badgeCounts: { tier: BadgeTier; count: number }[] = [
  { tier: 'gold', count: 1 },
  { tier: 'silver', count: 1 },
  { tier: 'bronze', count: 1 },
  { tier: 'top10', count: 7 },
]

export const totalBadgeCount = badgeCounts.reduce((sum, badge) => sum + badge.count, 0)

export const rankingBadges: RankingBadge[] = [
  {
    id: 'badge-2026-10-w5',
    tier: 'top10',
    name: '10월 5주차 주간 상위 10%',
    detail: '최종 28위 · 11.02 받음',
  },
  {
    id: 'badge-2026-10-w3',
    tier: 'bronze',
    name: '10월 3주차 주간 동',
    detail: '최종 3위 · 10.19 받음',
  },
  {
    id: 'badge-2026-10-w2',
    tier: 'top10',
    name: '10월 2주차 주간 상위 10%',
    detail: '최종 25위 · 10.12 받음',
  },
]

export const themeOptions: { id: ThemeMode; label: string }[] = [
  { id: 'light', label: '라이트' },
  { id: 'dark', label: '다크' },
  { id: 'system', label: '시스템' },
]

export const friendRequestCount = 2
export const achievements = { earned: 6, total: 11 }
export const loginDeviceCount = 2
