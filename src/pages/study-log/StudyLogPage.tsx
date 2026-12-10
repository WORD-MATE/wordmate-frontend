import { useState } from 'react'
import { getRecords } from '@/api/records'
import { getStatsSummary } from '@/api/stats'
import type { StatsPeriod } from '@/api/types'
import { useApiQuery } from '@/hooks/useApiQuery'
import LearningCalendar from '@/pages/study-log/LearningCalendar'
import SessionCard from '@/pages/study-log/SessionCard'
import SummarySection from '@/pages/study-log/SummarySection'
import WeeklyChart from '@/pages/study-log/WeeklyChart'

const RECORD_PAGE_SIZE = 20

export default function StudyLogPage() {
  const [period, setPeriod] = useState<StatsPeriod>('WEEK')

  const summaryQuery = useApiQuery(`stats/summary/${period}`, () => getStatsSummary(period))
  const recordsQuery = useApiQuery('records', () => getRecords({ size: RECORD_PAGE_SIZE }))
  const records = recordsQuery.data?.items ?? []

  return (
    <div className="flex flex-col">
      <h1 className="text-content pb-6 text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        학습 기록
      </h1>

      <SummarySection period={period} summary={summaryQuery.data} onChange={setPeriod} />

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-8 pt-8">
        <div className="flex min-w-0 flex-col gap-8">
          <WeeklyChart />

          <section aria-label="최근 풀이 기록" className="flex flex-col">
            <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
              최근 풀이 기록
            </h2>

            {recordsQuery.loading ? (
              <p role="status" className="text-content-muted py-10 text-sm">
                불러오고 있어요
              </p>
            ) : recordsQuery.error !== null ? (
              <div className="flex flex-col items-start gap-3 py-10">
                <p role="status" className="text-content-muted text-sm">
                  풀이 기록을 불러오지 못했어요
                </p>
                <button
                  type="button"
                  onClick={recordsQuery.reload}
                  className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
                >
                  다시 시도
                </button>
              </div>
            ) : records.length === 0 ? (
              <p role="status" className="text-content-muted py-10 text-sm">
                아직 풀이 기록이 없어요
              </p>
            ) : (
              <ul className="grid grid-cols-1 gap-3 pt-3.5 sm:grid-cols-2">
                {records.map((record) => (
                  <SessionCard key={record.recordId} record={record} />
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <LearningCalendar />
        </div>
      </div>
    </div>
  )
}
