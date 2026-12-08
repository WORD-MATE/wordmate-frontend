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
import { blockUser, getBadges, reportUser, unblockUser } from '@/api/social'
import { getUserProfile } from '@/api/users'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { chipIconForAchievement } from '@/pages/my-page/achievementsData'
import { reportReasonCode } from '@/pages/battle/reportData'
import { paths } from '@/routes/paths'

type OpenDialog = 'block' | 'report' | null

const actionButton =
  'bg-background-subtle text-content hover:bg-background-disabled flex h-12 items-center justify-center gap-2 rounded-md px-5 text-[15px] leading-[22.5px] font-bold'

const quietButton =
  'text-content-secondary hover:text-content flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold'

export default function FriendProfilePage() {
  const { friendId = '' } = useParams()
  const [reported, setReported] = useState(false)
  const [dialog, setDialog] = useState<OpenDialog>(null)

  const profileQuery = useApiQuery(`users/${friendId}`, () => getUserProfile(friendId))
  const badgesQuery = useApiQuery(`badges/${friendId}`, () => getBadges(friendId))

  const block = useApiMutation(blockUser)
  const unblock = useApiMutation(unblockUser)
  const report = useApiMutation(reportUser)

  const data = profileQuery.data
  const blocked = data?.relation.isBlocked ?? false

  const profile = data
    ? {
        name: data.user.name,
        subtitle: [
          data.user.grade === null || data.user.classNo === null
            ? null
            : `${data.user.grade}학년 ${data.user.classNo}반`,
          `Lv.${data.level}`,
          data.tier,
        ]
          .filter(Boolean)
          .join(' · '),
        isFriend: data.relation.isFriend,
        featuredBadge: data.representativeBadge?.name ?? null,
        achievements: (badgesQuery.data ?? [])
          .filter((badge) => badge.type === 'ACHIEVEMENT' && badge.earned)
          .map((badge) => ({
            id: badge.badgeId,
            icon: chipIconForAchievement(badge.name, badge.condition),
            name: badge.name,
          })),
      }
    : null

  if (profileQuery.loading) {
    return (
      <p role="status" className="text-content-muted py-20 text-center text-sm leading-[21px]">
        프로필을 불러오고 있어요
      </p>
    )
  }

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

      <div className="grid grid-cols-1 gap-x-3 gap-y-6">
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
                  {!blocked && profile.isFriend && (
                    <span className="bg-background-disabled text-content-secondary flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold">
                      친구
                    </span>
                  )}
                </h2>

                <p className="text-content-secondary text-[15px] leading-[22.5px] tracking-[-0.15px]">
                  {profile.subtitle}
                </p>

                {!blocked && profile.featuredBadge !== null && (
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
                <button
                  type="button"
                  onClick={async () => {
                    await unblock.run(friendId)
                    profileQuery.reload()
                  }}
                  className={actionButton}
                >
                  차단 해제
                </button>
              ) : (
                <>
                  {profile.isFriend && (
                    <span className={`${actionButton} cursor-default`}>
                      <Check16Icon />
                      친구
                    </span>
                  )}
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
      </div>

      {dialog === 'block' && (
        <ConfirmDialog
          title={`${profile.name}님을 차단할까요?`}
          description="친구와 친구 요청이 모두 끊기고, 상대는 나에게 친구 요청·리액션을 보낼 수 없어요. 상대에게 알림은 가지 않아요."
          confirmLabel="차단"
          destructive
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            setDialog(null)
            await block.run(friendId)
            profileQuery.reload()
          }}
        />
      )}

      {dialog === 'report' && (
        <ReportDialog
          playerName={profile.name}
          onClose={() => setDialog(null)}
          onSubmit={async ({ reasonId, detail }) => {
            setDialog(null)
            const result = await report.run({
              targetId: friendId,
              reason: reportReasonCode[reasonId] ?? 'OTHER',
              detail: detail === '' ? undefined : detail,
            })
            if (result) setReported(true)
          }}
        />
      )}
    </div>
  )
}
