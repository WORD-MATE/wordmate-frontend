import { Link } from 'react-router-dom'
import {
  ArrowRightAltIcon,
  EditProfileIcon,
  ProfileAvatarLargeIcon,
} from '@/components/icons/WordmateIcons'
import { level, profile } from '@/pages/my-page/myPageData'
import { paths } from '@/routes/paths'

function Metric({ term, value, unit }: { term: string; value: number; unit: string }) {
  return (
    <div className="bg-background-subtle flex flex-col gap-1 rounded-md px-3.5 py-3">
      <dt className="text-content-muted text-xs leading-[18px] font-semibold tracking-[-0.15px]">
        {term}
      </dt>
      <dd className="flex items-baseline gap-1">
        <span className="text-content text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
          {value}
        </span>
        <span className="text-content-muted text-[13px] leading-[19.5px] font-semibold">
          {unit}
        </span>
      </dd>
    </div>
  )
}

export default function ProfileCard() {
  return (
    <section
      aria-label="내 프로필"
      className="bg-background-card flex flex-col gap-6 rounded-lg px-8 py-7"
    >
      <div className="desktop:flex-row desktop:items-center flex flex-col justify-between gap-6">
        <div className="flex items-center gap-[18px]">
          <button
            type="button"
            aria-label="프로필 사진 바꾸기"
            className="relative shrink-0 rounded-md"
          >
            <span className="bg-background-icon flex size-22 items-center justify-center rounded-md">
              <ProfileAvatarLargeIcon />
            </span>
            <span className="bg-content border-background absolute top-[66px] left-[66px] flex size-[26px] items-center justify-center rounded-[13px] border-2">
              <EditProfileIcon />
            </span>
          </button>

          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="text-content truncate text-2xl leading-9 font-extrabold tracking-[-0.72px]">
              {profile.name}
            </h2>
            <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
              {profile.classroom}
            </p>
          </div>
        </div>

        <dl className="grid shrink-0 grid-cols-3 gap-2">
          <Metric term="연속 학습" value={profile.streakDays} unit="일" />
          <Metric term="이번 주 순위" value={profile.weeklyRank} unit="위" />
          <Metric term="대결 승리" value={profile.battleWins} unit="회" />
        </dl>
      </div>

      <div className="border-border-default flex flex-col gap-2.5 border-t pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-2">
            <span className="text-content text-lg leading-[27px] font-extrabold tracking-[-0.36px]">
              Lv.{level.value}
            </span>
            <span className="bg-background-disabled text-content-secondary flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.36px]">
              {level.tier}
            </span>
          </p>

          <Link
            to={paths.xpHistory}
            className="text-content-muted ml-auto flex items-center gap-0.5 text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]"
          >
            XP 내역
            <ArrowRightAltIcon />
          </Link>
        </div>

        <div
          role="progressbar"
          aria-label="다음 레벨까지 남은 XP"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={level.progressPercent}
          className="bg-background-disabled h-2 w-full overflow-hidden rounded-xs"
        >
          <span
            aria-hidden="true"
            className="bg-brand block h-2"
            style={{ width: `${level.progressPercent}%` }}
          />
        </div>

        <p className="text-content-muted flex flex-wrap justify-between gap-3 text-[13px] leading-[19.5px] tracking-[-0.15px]">
          <span>누적 {level.totalXp.toLocaleString()} XP</span>
          <span>다음 레벨까지 {level.xpToNextLevel} XP</span>
        </p>
      </div>
    </section>
  )
}
