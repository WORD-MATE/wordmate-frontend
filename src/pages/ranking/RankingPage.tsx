import { useMemo, useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import RankingPodium from '@/pages/ranking/RankingPodium'
import RankingList from '@/pages/ranking/RankingList'
import MyRankCard from '@/pages/ranking/MyRankCard'
import { useRanking, useMyRanking } from '@/hooks/queries'
import { useAuth } from '@/lib/useAuth'
import type { SegmentedOption } from '@/components/controls/SegmentedTabs'

type Scope = 'SCHOOL' | 'GRADE' | 'CLASS' | 'FRIENDS'
type Period = 'WEEKLY' | 'MONTHLY' | 'TOTAL'

const periodOptions: SegmentedOption<Period>[] = [
  { id: 'WEEKLY', label: '주간' },
  { id: 'MONTHLY', label: '월간' },
  { id: 'TOTAL', label: '전체' },
]

const periodLabel: Record<Period, string> = {
  WEEKLY: '이번 주 XP',
  MONTHLY: '이번 달 XP',
  TOTAL: '전체 XP',
}

export default function RankingPage() {
  const { user } = useAuth()
  const [scope, setScope] = useState<Scope>('SCHOOL')
  const [period, setPeriod] = useState<Period>('WEEKLY')

  const { data: ranking } = useRanking(scope, period)
  const { data: myRanking } = useMyRanking(scope, period)

  const availableScopes = useMemo(() => {
    const scopes: SegmentedOption<Scope>[] = [{ id: 'SCHOOL', label: '학교 전체' }]
    if (user?.grade) scopes.push({ id: 'GRADE', label: '학년' })
    if (user?.classNo) scopes.push({ id: 'CLASS', label: '반' })
    scopes.push({ id: 'FRIENDS', label: '친구' })
    return scopes
  }, [user?.grade, user?.classNo])

  const entries = ranking?.items ?? []
  const podium = entries.slice(0, 3)
  const rest = entries.slice(3)

  return (
    <div className="flex flex-col">
      <h1 className="sr-only">랭킹</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          label="랭킹 범위"
          options={availableScopes}
          value={scope}
          onChange={setScope}
        />
        <SegmentedTabs
          label="랭킹 기간"
          options={periodOptions}
          value={period}
          onChange={setPeriod}
        />
      </div>

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-5 pt-5">
        <div className="flex min-w-0 flex-col gap-4">
          <RankingPodium entries={podium} />
          <RankingList entries={rest} />
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          {myRanking && <MyRankCard myRanking={myRanking} periodLabel={periodLabel[period]} />}
        </div>
      </div>
    </div>
  )
}
