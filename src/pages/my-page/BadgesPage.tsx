import { useMemo, useState } from 'react'
import PageTitle from '@/components/layout/PageTitle'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import BadgeIcon from '@/pages/my-page/BadgeIcon'
import {
  badgeFilterOptions,
  earnedBadges,
  groupByMonth,
  type BadgePeriod,
} from '@/pages/my-page/badgesData'
import { setFeaturedBadgeId, useFeaturedBadgeId } from '@/pages/my-page/featuredBadgeStore'
import { badgeCounts, badgeTierLabel } from '@/pages/my-page/myPageData'
import { paths } from '@/routes/paths'

export default function BadgesPage() {
  const [filter, setFilter] = useState<'all' | BadgePeriod>('all')
  const featuredId = useFeaturedBadgeId()

  const months = useMemo(
    () =>
      groupByMonth(
        filter === 'all' ? earnedBadges : earnedBadges.filter((badge) => badge.period === filter),
      ),
    [filter],
  )

  return (
    <div className="flex flex-col">
      <PageTitle title="랭킹 배지" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-6">
        <div className="flex min-w-0 flex-col gap-6">
          <SegmentedTabs
            label="배지 기간"
            options={badgeFilterOptions}
            value={filter}
            onChange={setFilter}
          />

          {months.map(({ month, badges }) => (
            <section key={month} aria-label={month} className="flex flex-col">
              <h2 className="text-content-muted px-1 text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
                {month}
              </h2>

              <ul className="bg-background-card mt-2 grid grid-cols-1 rounded-lg px-4 py-1 sm:grid-cols-2 sm:gap-x-8">
                {badges.map((badge) => {
                  const featured = badge.id === featuredId

                  return (
                    <li key={badge.id}>
                      <button
                        type="button"
                        aria-pressed={featured}
                        onClick={() => setFeaturedBadgeId(badge.id)}
                        className="hover:bg-background-subtle flex min-h-16 w-full items-center gap-3 rounded-sm py-2.5 text-left"
                      >
                        <span
                          className={`flex size-11 shrink-0 items-center justify-center rounded-md ${
                            featured ? 'bg-brand' : 'bg-background-icon'
                          }`}
                        >
                          <BadgeIcon tier={badge.tier} />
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
                          <span className="bg-brand text-content-on-accent shrink-0 rounded-xs px-[7px] py-0.5 text-xs leading-[18px] font-bold tracking-[-0.15px]">
                            대표
                          </span>
                        )}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <section
            aria-label="받은 배지"
            className="bg-background-card flex flex-col gap-3 rounded-lg p-5"
          >
            <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
              받은 배지 {earnedBadges.length}개
            </h2>

            <ul className="flex flex-wrap gap-1.5">
              {badgeCounts.map(({ tier, count }) => (
                <li
                  key={tier}
                  className="bg-background-subtle flex h-8 items-center gap-1.5 rounded-sm px-2.5"
                >
                  <span className="flex size-[18px] items-center justify-center overflow-hidden">
                    <BadgeIcon tier={tier} />
                  </span>
                  <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                    {badgeTierLabel[tier]}
                  </span>
                  <span className="text-content text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
                    {count}
                  </span>
                </li>
              ))}
            </ul>

            <p className="text-content-muted text-[13px] leading-[19.5px] tracking-[-0.15px]">
              누르면 대표 배지로 정해요. 대표 배지는 프로필과 랭킹 목록에 보여요.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}
