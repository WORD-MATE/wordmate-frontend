import type { StatsSummary } from '@/api/stats'
import type { StatsPeriod } from '@/api/types'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { periodOptions } from '@/pages/study-log/studyLogData'

function Metric({ term, value, unit }: { term: string; value: string; unit: string }) {
  return (
    <div className="border-border-default flex flex-col gap-1 sm:border-l sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
      <dt className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
        {term}
      </dt>
      <dd className="flex items-baseline gap-1">
        <span className="text-content text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
          {value}
        </span>
        <span className="text-content-secondary text-sm leading-[21px] font-semibold">{unit}</span>
      </dd>
    </div>
  )
}

type SummarySectionProps = {
  period: StatsPeriod
  summary: StatsSummary | null
  onChange: (period: StatsPeriod) => void
}

export default function SummarySection({ period, summary, onChange }: SummarySectionProps) {
  const dash = '-'

  return (
    <section
      aria-label="학습 요약"
      className="bg-background-card flex flex-col gap-4 rounded-lg p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">학습 요약</h2>
        <SegmentedTabs
          label="학습 요약 기간"
          options={periodOptions}
          value={period}
          onChange={onChange}
        />
      </div>

      <dl className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Metric
          term="학습한 단어"
          value={summary === null ? dash : summary.studiedWordCount.toLocaleString()}
          unit="개"
        />
        <Metric
          term="푼 문제"
          value={summary === null ? dash : summary.solvedCount.toLocaleString()}
          unit="문제"
        />
        <Metric
          term="정답률"
          value={summary === null || summary.accuracy === null ? dash : summary.accuracy.toFixed(1)}
          unit="%"
        />
      </dl>
    </section>
  )
}
