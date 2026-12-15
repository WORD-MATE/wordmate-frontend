import { useState } from 'react'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { AchievementBadgeIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import { getBadges } from '@/api/social'
import { useApiQuery } from '@/hooks/useApiQuery'
import {
  achievementFilterOptions,
  filterAchievements,
  toAchievement,
  type Achievement,
  type AchievementFilter,
} from '@/pages/my-page/achievementsData'
import { paths } from '@/routes/paths'

function AchievementCard({ achievement }: { achievement: Achievement }) {
  const earned = achievement.earnedDate !== undefined

  return (
    <li className="bg-background-card flex items-start gap-3.5 rounded-lg p-[18px]">
      <span
        className={`bg-background-icon flex size-12 shrink-0 items-center justify-center rounded-md ${
          earned ? '' : 'opacity-45'
        }`}
      >
        <AchievementBadgeIcon id={achievement.icon} />
      </span>

      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-baseline gap-[5px]">
          <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
            {achievement.name}
          </span>
          <span className="text-content-muted shrink-0 text-xs leading-[18px] font-medium tracking-[-0.15px]">
            {achievement.category}
          </span>
        </span>

        <span className="text-content-secondary truncate text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {achievement.description}
        </span>

        {earned ? (
          <span className="text-content-muted pt-1.5 text-xs leading-[18px] tracking-[-0.15px]">
            {achievement.earnedDate} 달성
          </span>
        ) : (
          <span className="text-content-muted pt-1.5 text-xs leading-[18px] tracking-[-0.15px]">
            아직 못 받았어요
          </span>
        )}
      </span>
    </li>
  )
}

export default function AchievementsPage() {
  const [filter, setFilter] = useState<AchievementFilter>('all')
  const badges = useApiQuery('badges/achievement', () => getBadges())

  const achievements = (badges.data ?? [])
    .filter((badge) => badge.type === 'ACHIEVEMENT')
    .map(toAchievement)

  const earnedCount = achievements.filter(
    (achievement) => achievement.earnedDate !== undefined,
  ).length
  const total = achievements.length
  const visible = filterAchievements(achievements, filter)
  const percent = total > 0 ? Math.round((earnedCount / total) * 100) : 0

  return (
    <div className="flex flex-col">
      <PageTitle title="업적" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <section
        aria-label="달성한 업적"
        className="bg-background-card flex flex-col gap-5 rounded-lg p-5 sm:flex-row sm:items-center sm:gap-6"
      >
        <p className="flex shrink-0 flex-col gap-1">
          <span className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
            달성한 업적
          </span>
          <span className="flex items-baseline">
            <span className="text-content text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
              {earnedCount}
            </span>
            <span className="text-content-secondary text-sm leading-[21px] font-semibold tracking-[-0.78px]">
              /{total}
            </span>
          </span>
        </p>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span
            role="progressbar"
            aria-label="전체 업적 진행률"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="bg-background-disabled h-2 w-full overflow-hidden rounded-xs"
          >
            <span
              aria-hidden="true"
              className="bg-brand block h-2"
              style={{ width: `${percent}%` }}
            />
          </span>
          <p className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
            조건을 채우면 자동으로 받아요. 받은 업적은 프로필에서 다른 친구도 볼 수 있어요.
          </p>
        </div>
      </section>

      <div className="pt-5">
        <SegmentedTabs
          label="업적 보기"
          options={achievementFilterOptions(earnedCount, total - earnedCount)}
          value={filter}
          onChange={setFilter}
        />
      </div>

      {badges.loading && (
        <p className="text-content-muted pt-5 text-sm leading-[21px]">업적을 불러오고 있어요</p>
      )}

      {badges.error && (
        <p role="status" className="text-content-muted pt-5 text-sm leading-[21px]">
          업적을 불러오지 못했어요
        </p>
      )}

      <ul className="desktop:grid-cols-4 grid grid-cols-1 gap-3 pt-5 sm:grid-cols-2">
        {visible.map((achievement) => (
          <AchievementCard key={achievement.id} achievement={achievement} />
        ))}
      </ul>
    </div>
  )
}
