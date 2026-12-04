import { useMemo, useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import MyRankCard from '@/pages/ranking/MyRankCard'
import RankingList from '@/pages/ranking/RankingList'
import RankingPodium from '@/pages/ranking/RankingPodium'
import {
  periodOptions,
  rankStudents,
  rankingStudents,
  scopeOptions,
  summarizeMyRank,
  type RankingPeriod,
  type RankingScope,
} from '@/pages/ranking/rankingData'

export default function RankingPage() {
  const [scope, setScope] = useState<RankingScope>('school')
  const [period, setPeriod] = useState<RankingPeriod>('weekly')

  const ranked = useMemo(() => rankStudents(rankingStudents, scope, period), [scope, period])
  const summary = useMemo(() => summarizeMyRank(ranked), [ranked])
  const rest = ranked.slice(3)

  return (
    <div className="flex flex-col">
      <h1 className="sr-only">랭킹</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs label="랭킹 범위" options={scopeOptions} value={scope} onChange={setScope} />
        <SegmentedTabs
          label="랭킹 기간"
          options={periodOptions}
          value={period}
          onChange={setPeriod}
        />
      </div>

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-5 pt-5">
        <div className="flex min-w-0 flex-col gap-4">
          <RankingPodium students={ranked} />
          <RankingList students={rest} />
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          {summary && <MyRankCard summary={summary} period={period} />}
        </div>
      </div>
    </div>
  )
}
