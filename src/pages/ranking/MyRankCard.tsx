import RankChange from '@/pages/ranking/RankChange'
import type { MyRanking } from '@/lib/types'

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
  myRanking: MyRanking
  periodLabel: string
}

export default function MyRankCard({ myRanking, periodLabel }: Props) {
  return (
    <section aria-label="내 순위" className="bg-background-card flex flex-col gap-4 rounded-lg p-5">
      <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">내 순위</h2>

      <p className="flex items-center gap-2.5">
        <span className="text-content text-4xl leading-[43.2px] font-extrabold tracking-[-1.08px]">
          {myRanking.rank != null ? `${myRanking.rank}위` : '—'}
        </span>
        {myRanking.change != null && (
          <span className="bg-background-disabled flex h-[22px] items-center rounded-xs pr-[7px] pl-[5px]">
            <RankChange change={myRanking.change} />
          </span>
        )}
      </p>

      <dl className="border-border-default grid grid-cols-3 gap-2 border-y py-3.5">
        <Field term={periodLabel} description={myRanking.xp.toLocaleString('ko-KR')} />
        <Field
          term="상위"
          description={myRanking.topPercent != null ? `${myRanking.topPercent}%` : '—'}
        />
        <Field
          term="다음까지"
          description={myRanking.gapToNext != null ? `${myRanking.gapToNext} XP` : '—'}
        />
      </dl>
    </section>
  )
}
