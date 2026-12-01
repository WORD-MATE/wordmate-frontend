import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightAltIcon,
  BadgeBronzeIcon,
  BadgeGoldIcon,
  BadgeSilverIcon,
  BadgeTop10Icon,
} from '@/components/icons/WordmateIcons'
import {
  badgeCounts,
  badgeTierLabel,
  rankingBadges,
  totalBadgeCount,
  type BadgeTier,
} from '@/pages/my-page/myPageData'
import { paths } from '@/routes/paths'

const badgeIcon: Record<BadgeTier, () => React.ReactElement> = {
  gold: BadgeGoldIcon,
  silver: BadgeSilverIcon,
  bronze: BadgeBronzeIcon,
  top10: BadgeTop10Icon,
}

export default function RankingBadgesSection() {
  const [featuredId, setFeaturedId] = useState(rankingBadges[0].id)

  return (
    <section aria-label="랭킹 배지" className="flex flex-col">
      <div className="flex items-center gap-2 px-1">
        <h2 className="text-content-muted text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
          랭킹 배지 {totalBadgeCount}
        </h2>
        <Link
          to={paths.badges}
          className="text-content-muted ml-auto flex items-center gap-0.5 text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]"
        >
          전체 보기
          <ArrowRightAltIcon />
        </Link>
      </div>

      <div className="bg-background-card mt-2 flex flex-col rounded-lg px-4 pt-1 pb-3.5">
        <ul className="border-border-default flex flex-wrap gap-1.5 border-b pt-3 pb-4">
          {badgeCounts.map(({ tier, count }) => {
            const Icon = badgeIcon[tier]

            return (
              <li
                key={tier}
                className="bg-background-subtle flex h-8 items-center gap-1.5 rounded-sm px-2.5"
              >
                <span className="flex size-[18px] items-center justify-center overflow-hidden">
                  <Icon />
                </span>
                <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                  {badgeTierLabel[tier]}
                </span>
                <span className="text-content text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
                  {count}
                </span>
              </li>
            )
          })}
        </ul>

        <ul className="flex flex-col">
          {rankingBadges.map((badge) => {
            const Icon = badgeIcon[badge.tier]
            const featured = badge.id === featuredId

            return (
              <li key={badge.id} className="border-border-default border-b last:border-b-0">
                <button
                  type="button"
                  aria-pressed={featured}
                  onClick={() => setFeaturedId(badge.id)}
                  className="hover:bg-background-subtle -mx-4 flex min-h-16 w-[calc(100%+32px)] items-center gap-3 px-4 py-2.5 text-left"
                >
                  <span
                    className={`flex size-11 shrink-0 items-center justify-center rounded-md ${
                      featured ? 'bg-brand' : 'bg-background-icon'
                    }`}
                  >
                    <Icon />
                  </span>

                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-content truncate text-[15px] leading-[22.5px] font-bold">
                      {badge.name}
                    </span>
                    <span className="text-content-secondary truncate text-[13px] leading-[19.5px]">
                      {badge.detail}
                    </span>
                  </span>

                  {featured && (
                    <span className="bg-background-disabled text-content-secondary shrink-0 rounded-xs px-[7px] py-0.5 text-xs leading-[18px] font-semibold tracking-[-0.15px]">
                      대표 배지
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>

        <p className="text-content-muted pt-2.5 text-xs leading-[18px] tracking-[-0.15px]">
          누르면 대표 배지로 정해요. 대표 배지는 프로필과 랭킹 목록에 보여요.
        </p>
      </div>
    </section>
  )
}
