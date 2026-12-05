import { useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { getMyRank, getRanking } from '@/api/ranking'
import { getMe } from '@/api/users'
import { useApiQuery } from '@/hooks/useApiQuery'
import MyRankCard from '@/pages/ranking/MyRankCard'
import RankingList from '@/pages/ranking/RankingList'
import RankingPodium from '@/pages/ranking/RankingPodium'
import {
  apiPeriod,
  apiScope,
  periodOptions,
  scopeOptionsFor,
  toMyRankSummary,
  toRankedStudent,
  type RankingPeriod,
  type RankingScope,
} from '@/pages/ranking/rankingData'

export default function RankingPage() {
  const [scope, setScope] = useState<RankingScope>('school')
  const [period, setPeriod] = useState<RankingPeriod>('weekly')

  const me = useApiQuery('me', getMe)
  const ranking = useApiQuery(`ranking/${scope}/${period}`, () =>
    getRanking({ scope: apiScope[scope], period: apiPeriod[period], size: 50 }),
  )
  const myRank = useApiQuery(`ranking/me/${scope}/${period}`, () =>
    getMyRank({ scope: apiScope[scope], period: apiPeriod[period] }),
  )

  const myUserId = me.data?.userId ?? null
  const ranked = (ranking.data?.items ?? []).map((entry) => toRankedStudent(entry, myUserId))
  const summary = myRank.data ? toMyRankSummary(myRank.data, me.data?.level.tier ?? '') : null
  const rest = ranked.slice(3)
  const unavailable = ranking.data !== null && !ranking.data.available

  return (
    <div className="flex flex-col">
      <h1 className="sr-only">랭킹</h1>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedTabs
          label="랭킹 범위"
          options={scopeOptionsFor(me.data?.grade ?? null, me.data?.classNo ?? null)}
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
          {ranking.loading && (
            <p className="text-content-muted text-sm leading-[21px]">랭킹을 불러오고 있어요</p>
          )}

          {ranking.error && (
            <p role="status" className="text-content-muted text-sm leading-[21px]">
              랭킹을 불러오지 못했어요
            </p>
          )}

          {unavailable ? (
            <p className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
              아직 집계된 랭킹이 없어요.
            </p>
          ) : (
            <>
              <RankingPodium students={ranked} />
              <RankingList students={rest} />
            </>
          )}
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          {summary && <MyRankCard summary={summary} period={period} />}
        </div>
      </div>
    </div>
  )
}
