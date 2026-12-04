import type { BadgeTier } from '@/pages/my-page/myPageData'

export type BadgePeriod = 'weekly' | 'monthly'

export type EarnedBadge = {
  id: string
  tier: BadgeTier
  period: BadgePeriod
  month: string
  name: string
  detail: string
}

export const badgeFilterOptions: { id: 'all' | BadgePeriod; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'weekly', label: '주간' },
  { id: 'monthly', label: '월간' },
]

export const earnedBadges: EarnedBadge[] = [
  {
    id: 'badge-2026-10-w5',
    tier: 'top10',
    period: 'weekly',
    month: '2026년 11월',
    name: '10월 5주차 주간 상위 10%',
    detail: '최종 28위 · 11.02 받음',
  },
  {
    id: 'badge-2026-10-w3',
    tier: 'bronze',
    period: 'weekly',
    month: '2026년 10월',
    name: '10월 3주차 주간 동',
    detail: '최종 3위 · 10.19 받음',
  },
  {
    id: 'badge-2026-10-w2',
    tier: 'top10',
    period: 'weekly',
    month: '2026년 10월',
    name: '10월 2주차 주간 상위 10%',
    detail: '최종 25위 · 10.12 받음',
  },
  {
    id: 'badge-2026-09-m',
    tier: 'top10',
    period: 'monthly',
    month: '2026년 10월',
    name: '9월 월간 상위 10%',
    detail: '최종 19위 · 10.01 받음',
  },
  {
    id: 'badge-2026-09-w4',
    tier: 'silver',
    period: 'weekly',
    month: '2026년 9월',
    name: '9월 4주차 주간 은',
    detail: '최종 2위 · 09.28 받음',
  },
  {
    id: 'badge-2026-09-w3',
    tier: 'top10',
    period: 'weekly',
    month: '2026년 9월',
    name: '9월 3주차 주간 상위 10%',
    detail: '최종 17위 · 09.21 받음',
  },
  {
    id: 'badge-2026-09-w1',
    tier: 'top10',
    period: 'weekly',
    month: '2026년 9월',
    name: '9월 1주차 주간 상위 10%',
    detail: '최종 30위 · 09.07 받음',
  },
  {
    id: 'badge-2026-08-m',
    tier: 'top10',
    period: 'monthly',
    month: '2026년 9월',
    name: '8월 월간 상위 10%',
    detail: '최종 14위 · 09.01 받음',
  },
  {
    id: 'badge-2026-08-w4',
    tier: 'gold',
    period: 'weekly',
    month: '2026년 8월',
    name: '8월 4주차 주간 금',
    detail: '최종 1위 · 08.31 받음',
  },
  {
    id: 'badge-2026-08-w2',
    tier: 'top10',
    period: 'weekly',
    month: '2026년 8월',
    name: '8월 2주차 주간 상위 10%',
    detail: '최종 22위 · 08.17 받음',
  },
]

export const defaultFeaturedBadgeId = 'badge-2026-08-w4'

export const recentBadges = earnedBadges.slice(0, 3)

export function groupByMonth(badges: EarnedBadge[]) {
  const months: { month: string; badges: EarnedBadge[] }[] = []

  badges.forEach((badge) => {
    const group = months.find((item) => item.month === badge.month)
    if (group) group.badges.push(badge)
    else months.push({ month: badge.month, badges: [badge] })
  })

  return months
}
