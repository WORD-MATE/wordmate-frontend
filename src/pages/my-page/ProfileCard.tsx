import { Link } from 'react-router-dom'
import {
  ArrowRightAltIcon,
  EditProfileIcon,
  ProfileAvatarLargeIcon,
} from '@/components/icons/WordmateIcons'
import { useState } from 'react'
import { getAvatars, updateProfile } from '@/api/users'
import type { LevelInfo } from '@/api/types'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { paths } from '@/routes/paths'

function Metric({ term, value, unit }: { term: string; value: number | null; unit: string }) {
  return (
    <div className="bg-background-subtle flex flex-col gap-1 rounded-md px-3.5 py-3">
      <dt className="text-content-muted text-xs leading-[18px] font-semibold tracking-[-0.15px]">
        {term}
      </dt>
      <dd className="flex items-baseline gap-1">
        <span className="text-content text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
          {value ?? '-'}
        </span>
        <span className="text-content-muted text-[13px] leading-[19.5px] font-semibold">
          {unit}
        </span>
      </dd>
    </div>
  )
}

type ProfileCardProps = {
  name: string
  classroom: string
  streakDays: number
  weeklyRank: number | null
  battleWins: number
  level: LevelInfo | null
  avatarId: string | null
  onProfileChange: () => void
}

export default function ProfileCard({
  name,
  classroom,
  streakDays,
  weeklyRank,
  battleWins,
  level,
  avatarId,
  onProfileChange,
}: ProfileCardProps) {
  const [avatarPickerOpen, setAvatarPickerOpen] = useState(false)
  const avatars = useApiQuery(avatarPickerOpen ? 'avatars' : 'avatars/idle', () =>
    avatarPickerOpen ? getAvatars() : Promise.resolve([]),
  )
  const saveProfile = useApiMutation(updateProfile)

  const progressPercent =
    level && level.nextLevelXp
      ? Math.min(100, Math.round((level.currentLevelXp / level.nextLevelXp) * 100))
      : 0
  const xpToNextLevel =
    level && level.nextLevelXp ? Math.max(0, level.nextLevelXp - level.currentLevelXp) : 0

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
            onClick={() => setAvatarPickerOpen(true)}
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
              {name}
            </h2>
            <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
              {classroom}
            </p>
          </div>
        </div>

        <dl className="grid shrink-0 grid-cols-3 gap-2">
          <Metric term="연속 학습" value={streakDays} unit="일" />
          <Metric term="이번 주 순위" value={weeklyRank} unit="위" />
          <Metric term="대결 승리" value={battleWins} unit="회" />
        </dl>
      </div>

      <div className="border-border-default flex flex-col gap-2.5 border-t pt-5">
        <div className="flex flex-wrap items-center gap-3">
          <p className="flex items-center gap-2">
            <span className="text-content text-lg leading-[27px] font-extrabold tracking-[-0.36px]">
              Lv.{level?.level ?? 0}
            </span>
            <span className="bg-background-disabled text-content-secondary flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.36px]">
              {level?.tier ?? ''}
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
          aria-label="레벨 진행률"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          className="bg-background-disabled h-2 w-full overflow-hidden rounded-xs"
        >
          <span
            aria-hidden="true"
            className="bg-brand block h-2"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <p className="text-content-muted flex flex-wrap justify-between gap-3 text-[13px] leading-[19.5px] tracking-[-0.15px]">
          <span>누적 {(level?.totalXp ?? 0).toLocaleString()} XP</span>
          <span>다음 레벨까지 {xpToNextLevel} XP</span>
        </p>
      </div>

      {avatarPickerOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-6">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="avatar-picker-title"
            className="bg-background w-full max-w-[480px] rounded-xl p-6"
          >
            <h3
              id="avatar-picker-title"
              className="text-content text-lg leading-[27px] font-extrabold"
            >
              프로필 사진 바꾸기
            </h3>

            {avatars.loading && (
              <p className="text-content-muted pt-4 text-sm leading-[21px]">
                아바타를 불러오고 있어요
              </p>
            )}

            <ul className="grid grid-cols-4 gap-3 pt-4">
              {(avatars.data ?? []).map((avatar) => (
                <li key={avatar.avatarId}>
                  <button
                    type="button"
                    aria-pressed={avatar.avatarId === avatarId}
                    onClick={async () => {
                      const saved = await saveProfile.run({ avatarId: avatar.avatarId })
                      if (saved) {
                        setAvatarPickerOpen(false)
                        onProfileChange()
                      }
                    }}
                    className={`flex aspect-square w-full items-center justify-center overflow-clip rounded-md ${
                      avatar.avatarId === avatarId ? 'ring-brand ring-2' : 'bg-background-icon'
                    }`}
                  >
                    <img src={avatar.imageUrl} alt="" className="size-full object-cover" />
                  </button>
                </li>
              ))}
            </ul>

            <button
              type="button"
              onClick={() => setAvatarPickerOpen(false)}
              className="bg-background-subtle text-content mt-6 flex h-12 w-full items-center justify-center rounded-md text-[15px] leading-[22.5px] font-bold"
            >
              닫기
            </button>
          </section>
        </div>
      )}
    </section>
  )
}
