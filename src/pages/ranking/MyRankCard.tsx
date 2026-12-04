import RankChange from '@/pages/ranking/RankChange'
import { formatXp, type MyRankSummary, type RankingPeriod } from '@/pages/ranking/rankingData'

const periodLabel: Record<RankingPeriod, string> = {
  weekly: '이번 주 XP',
  monthly: '이번 달 XP',
  total: '전체 XP',
}

function Field({ term, description }: { term: string; description: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">{term}</dt>
      <dd className="text-content pt-0.5 text-base leading-6 font-extrabold tracking-[-0.15px]">
        {description}
      </dd>
    </div>
  )
}

type Props = {
  summary: MyRankSummary
  period: RankingPeriod
}

export default function MyRankCard({ summary, period }: Props) {
  return (
    <section aria-label="내 순위" className="bg-background-card flex flex-col gap-4 rounded-lg p-5">
      <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">내 순위</h2>

      <p className="flex items-center gap-2.5">
        <span className="text-content text-4xl leading-[43.2px] font-extrabold tracking-[-1.08px]">
          {summary.rank}위
        </span>
        <span className="bg-background-disabled flex h-[22px] items-center rounded-xs pr-[7px] pl-[5px]">
          <RankChange change={summary.change} />
        </span>
      </p>

      <dl className="border-border-default grid grid-cols-3 gap-2 border-y py-3.5">
        <Field term={periodLabel[period]} description={formatXp(summary.xp)} />
        <Field term="상위" description={`${summary.topPercent}%`} />
        <Field term="티어" description={summary.tier} />
      </dl>

      <div className="flex flex-col gap-2">
        <p className="flex items-start justify-between gap-2">
          <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {summary.nextRank === null ? '지금이 1위예요' : `${summary.nextRank}위까지`}
          </span>
          <span className="text-content text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
            {summary.nextRank === null ? '최고 기록' : `${formatXp(summary.xpToNextRank)} XP`}
          </span>
        </p>

        <div
          role="progressbar"
          aria-label="다음 순위까지"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={summary.progressPercent}
          className="bg-background-disabled h-1 overflow-clip rounded-xs"
        >
          <div
            className="bg-brand h-full transition-[width] duration-300 ease-out motion-reduce:transition-none"
            style={{ width: `${summary.progressPercent}%` }}
          />
        </div>
      </div>
    </section>
  )
}
