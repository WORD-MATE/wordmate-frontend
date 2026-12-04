import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  AchievementChipIcon,
  AvatarLargeIcon,
  BadgeGoldSmallIcon,
  Check16Icon,
} from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import ReportDialog from '@/pages/battle/ReportDialog'
import ConfirmDialog from '@/pages/my-page/ConfirmDialog'
import { findFriendProfile, profileSubtitle } from '@/pages/my-page/friendProfileData'
import { paths } from '@/routes/paths'

type OpenDialog = 'block' | 'report' | null

const actionButton =
  'bg-background-subtle text-content hover:bg-background-disabled flex h-12 items-center justify-center gap-2 rounded-md px-5 text-[15px] leading-[22.5px] font-bold'

const quietButton =
  'text-content-secondary hover:text-content flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold'

export default function FriendProfilePage() {
  const { friendId = '' } = useParams()
  const profile = findFriendProfile(friendId)
  const [blocked, setBlocked] = useState(false)
  const [reported, setReported] = useState(false)
  const [dialog, setDialog] = useState<OpenDialog>(null)

  if (!profile) {
    return (
      <section className="flex flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-content text-xl font-bold">프로필을 찾을 수 없어요</h1>
        <p className="text-content-secondary text-sm">친구 목록에서 다시 선택해주세요.</p>
        <Link
          to={paths.friends}
          className="text-content mt-2 rounded-md px-4 py-2 font-semibold underline"
        >
          친구 목록으로
        </Link>
      </section>
    )
  }

  return (
    <div className="flex flex-col">
      <PageTitle title="프로필" backTo={paths.friends} backLabel="친구 목록으로 돌아가기" />

      <div
        className={`grid grid-cols-1 gap-x-3 gap-y-6 ${
          blocked ? '' : 'desktop:grid-cols-[1fr_360px]'
        }`}
      >
        <div className="flex min-w-0 flex-col gap-8">
          <section
            aria-label="프로필"
            className="bg-background-card desktop:flex-row desktop:items-center flex flex-col justify-between gap-6 rounded-lg px-8 py-7"
          >
            <div className="flex items-center gap-[18px]">
              <span className="bg-background-icon flex size-18 shrink-0 items-center justify-center rounded-md">
                <AvatarLargeIcon />
              </span>

              <div className="flex min-w-0 flex-col gap-0.5">
                <h2 className="flex flex-wrap items-center gap-2">
                  <span className="text-content truncate text-2xl leading-9 font-extrabold tracking-[-0.72px]">
                    {profile.name}
                  </span>
                  {!blocked && (
                    <span className="bg-background-disabled text-content-secondary flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold">
                      친구
                    </span>
                  )}
                </h2>

                <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
                  {profileSubtitle(profile)}
                </p>

                {!blocked && (
                  <p className="pt-1.5">
                    <span className="bg-background-disabled text-content-secondary inline-flex h-[22px] items-center gap-1 rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
                      <BadgeGoldSmallIcon />
                      {profile.featuredBadge}
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {blocked ? (
                <button type="button" onClick={() => setBlocked(false)} className={actionButton}>
                  차단 해제
                </button>
              ) : (
                <>
                  <span className={`${actionButton} cursor-default`}>
                    <Check16Icon />
                    친구
                  </span>
                  <button
                    type="button"
                    onClick={() => setDialog('block')}
                    aria-label={`${profile.name} 차단하기`}
                    className={actionButton}
                  >
                    차단
                  </button>
                </>
              )}

              <button
                type="button"
                disabled={reported}
                onClick={() => setDialog('report')}
                className={`${quietButton} disabled:opacity-45`}
              >
                {reported ? '신고함' : '신고'}
              </button>
            </div>
          </section>

          {blocked ? (
            <p className="text-content-muted text-center text-[13px] leading-[19.5px] tracking-[-0.15px]">
              차단한 사용자예요. 차단을 풀면 프로필과 업적을 다시 볼 수 있어요.
            </p>
          ) : (
            <section aria-label="업적" className="flex flex-col">
              <h3 className="text-content-muted px-1 text-[13px] leading-[19.5px] font-bold tracking-[-0.15px]">
                업적 {profile.achievements.length}
              </h3>

              <ul className="bg-background-card mt-2 flex flex-wrap gap-2 rounded-lg p-5">
                {profile.achievements.map((achievement) => (
                  <li
                    key={achievement.id}
                    className="bg-background-subtle flex h-9 items-center gap-1.5 rounded-sm py-2 pr-3 pl-2"
                  >
                    <AchievementChipIcon id={achievement.icon} />
                    <span className="text-content text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
                      {achievement.name}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {!blocked && (
          <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
            <section
              aria-label="이번 주 랭킹"
              className="bg-background-card flex flex-col gap-4 rounded-lg p-5"
            >
              <h3 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
                이번 주 랭킹
              </h3>

              <dl className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <dt className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                    학교 순위
                  </dt>
                  <dd className="text-content text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
                    {profile.schoolRank}위
                  </dd>
                </div>
                <div className="flex flex-col gap-1">
                  <dt className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
                    이번 주 XP
                  </dt>
                  <dd className="text-content text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
                    {profile.weeklyXp.toLocaleString()}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        )}
      </div>

      {dialog === 'block' && (
        <ConfirmDialog
          title={`${profile.name}님을 차단할까요?`}
          description="친구와 친구 요청이 모두 끊기고, 상대는 나에게 친구 요청·리액션을 보낼 수 없어요. 상대에게 알림은 가지 않아요."
          confirmLabel="차단"
          destructive
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setBlocked(true)
            setDialog(null)
          }}
        />
      )}

      {dialog === 'report' && (
        <ReportDialog
          playerName={profile.name}
          onClose={() => setDialog(null)}
          onSubmit={() => {
            setReported(true)
            setDialog(null)
          }}
        />
      )}
    </div>
  )
}
