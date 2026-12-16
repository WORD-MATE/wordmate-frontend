import { getStatsSummary } from '@/api/stats'
import { useApiQuery } from '@/hooks/useApiQuery'
import { todayIso, todayOf, weeklyBars } from '@/pages/study-log/studyLogData'

const MAX_BAR_HEIGHT = 154

export default function WeeklyChart() {
  const summaryQuery = useApiQuery('stats/summary/WEEK', () => getStatsSummary('WEEK'))
  const bars = weeklyBars(summaryQuery.data?.series ?? [], todayIso(todayOf()))
  const max = Math.max(...bars.map((bar) => bar.count), 1)

  return (
    <section
      aria-label="이번 주 학습량"
      className="bg-background-card flex flex-col rounded-lg p-5"
    >
      <h2 className="text-content text-lg leading-[27px] font-bold tracking-[-0.36px]">
        이번 주 학습량
      </h2>
      <p className="text-content-secondary pt-0.5 text-[13px] leading-[19.5px] tracking-[-0.15px]">
        요일별 푼 문제 수
      </p>

      {bars.length === 0 ? (
        <p role="status" className="text-content-muted py-16 text-center text-sm">
          {summaryQuery.loading ? '불러오고 있어요' : '이번 주 학습 기록이 없어요'}
        </p>
      ) : (
        <ul className="flex h-[200px] items-stretch gap-2 pt-3.5">
          {bars.map((bar, index) => (
            <li
              key={`${bar.day}-${index}`}
              aria-label={`${bar.day}요일 ${bar.count}개`}
              className="flex flex-1 flex-col items-center gap-1.5"
            >
              <span className="text-content-muted h-4 text-[11px] leading-[16.5px] font-bold tracking-[-0.15px]">
                {bar.count > 0 ? bar.count : ''}
              </span>

              <span className="flex w-9 flex-1 items-end">
                <span
                  aria-hidden="true"
                  className={`min-h-0.5 w-9 rounded-t-xs ${
                    bar.today ? 'bg-brand' : 'bg-background-disabled'
                  }`}
                  style={{ height: Math.round((bar.count / max) * MAX_BAR_HEIGHT) || 2 }}
                />
              </span>

              <span className="text-content-secondary text-xs leading-[18px] tracking-[-0.15px]">
                {bar.day}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
