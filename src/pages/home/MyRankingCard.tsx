import { Link } from 'react-router-dom'
import { ArrowRightAltIcon, RankUpIcon } from '@/components/icons/WordmateIcons'
import { paths } from '@/routes/paths'
import type { HomeMyWeeklyRank } from '@/lib/types'

type Props = {
  rank: HomeMyWeeklyRank
}

export default function MyRankingCard({ rank }: Props) {
  return (
    <section className="bg-background-card flex flex-col gap-4 rounded-lg p-5">
      <div className="flex items-start gap-3">
        <div className="flex flex-1 items-center gap-2.5">
          <p className="text-content text-[28px] leading-[33.6px] font-extrabold tracking-[-0.84px]">
            {rank.rank != null ? `${rank.rank}위` : '—'}
          </p>
          {rank.change != null && rank.change > 0 && (
            <p className="bg-background-disabled flex h-[22px] items-center gap-0.5 rounded-xs pr-[7px] pl-[5px]">
              <RankUpIcon />
              <span className="text-info text-xs leading-[14.4px] font-bold">{rank.change}</span>
            </p>
          )}
        </div>
        <Link to={paths.ranking} className="flex items-center gap-0.5">
          <span className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
            전체 랭킹
          </span>
          <ArrowRightAltIcon />
        </Link>
      </div>

      <p className="text-content-secondary text-sm">
        주간 XP <strong className="text-content font-bold">{rank.xp.toLocaleString()}</strong>
      </p>
    </section>
  )
}
