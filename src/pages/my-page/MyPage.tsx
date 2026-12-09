import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import ToggleSwitch from '@/components/controls/ToggleSwitch'
import {
  AchievementIcon,
  DeleteAccountIcon,
  DevicesIcon,
  FriendsIcon,
  Logout22Icon,
  NoticeIcon,
  RankingPublicIcon,
  SupportIcon,
  TermsIcon,
  ThemeModeIcon,
  XpHistoryIcon,
} from '@/components/icons/WordmateIcons'
import ConfirmDialog from '@/pages/my-page/ConfirmDialog'
import {
  MenuButtonRow,
  MenuControlRow,
  MenuLinkRow,
  MenuSection,
} from '@/pages/my-page/MenuSection'
import ProfileCard from '@/pages/my-page/ProfileCard'
import RankingBadgesSection from '@/pages/my-page/RankingBadgesSection'
import { themeOptions, type ThemeMode } from '@/pages/my-page/myPageData'
import { logout } from '@/api/auth'
import { clearTokens } from '@/lib/authTokens'
import { getBattleHistory } from '@/api/battles'
import { getDevices } from '@/api/devices'
import { getMyRank } from '@/api/ranking'
import { getBadges, getFriendRequests } from '@/api/social'
import { getStreak } from '@/api/stats'
import { getNotices } from '@/api/support'
import { MAX_PAGE_SIZE } from '@/api/types'
import { getMe, updatePrivacy, withdraw } from '@/api/users'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { paths } from '@/routes/paths'

type OpenDialog = 'logout' | 'deleteAccount' | null

export default function MyPage() {
  const navigate = useNavigate()
  const [theme, setTheme] = useState<ThemeMode>('light')
  const [dialog, setDialog] = useState<OpenDialog>(null)

  const me = useApiQuery('me', getMe)
  const streak = useApiQuery('stats/streak', getStreak)
  const myRank = useApiQuery('ranking/me', () => getMyRank({ period: 'WEEKLY' }))
  const battles = useApiQuery('battles/history', () => getBattleHistory({ size: MAX_PAGE_SIZE }))
  const requests = useApiQuery('friends/requests', getFriendRequests)
  const badges = useApiQuery('badges', () => getBadges())
  const devices = useApiQuery('devices', getDevices)
  const notices = useApiQuery('notices', () => getNotices({ size: 20 }))

  const savePrivacy = useApiMutation(updatePrivacy)
  const signOut = useApiMutation(logout)
  const deleteAccount = useApiMutation(withdraw)

  const achievementBadges = (badges.data ?? []).filter((badge) => badge.type === 'ACHIEVEMENT')
  const friendRequestCount = requests.data?.received.length ?? 0
  const loginDeviceCount = (devices.data ?? []).length
  const unreadNoticeCount = (notices.data?.items ?? []).filter((notice) => !notice.read).length
  const rankingPublic = me.data?.rankingPublic ?? false
  const battleWins = (battles.data?.items ?? []).filter(
    (battle) => battle.outcome === 'WIN' || battle.outcome === 'WIN_BY_FORFEIT',
  ).length

  const toggleRankingPublic = async (next: boolean) => {
    const saved = await savePrivacy.run(next)
    if (saved) me.reload()
  }

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        마이페이지
      </h1>

      <ProfileCard
        name={me.data?.name ?? ''}
        classroom={
          me.data && me.data.grade !== null && me.data.classNo !== null
            ? `${me.data.grade}학년 ${me.data.classNo}반${me.data.number === null ? '' : ` ${me.data.number}번`}`
            : ''
        }
        streakDays={streak.data?.current ?? 0}
        weeklyRank={myRank.data?.rank ?? null}
        battleWins={battleWins}
        level={me.data?.level ?? null}
        avatarId={me.data?.avatarId ?? null}
        onProfileChange={me.reload}
      />

      <RankingBadgesSection />

      <MenuSection title="활동">
        <MenuLinkRow
          to={paths.friends}
          icon={<FriendsIcon />}
          label="친구"
          note={`받은 요청 ${friendRequestCount}`}
        />
        <MenuLinkRow
          to={paths.achievements}
          icon={<AchievementIcon />}
          label="업적"
          note={`${achievementBadges.filter((badge) => badge.earned).length}/${achievementBadges.length}`}
        />
        <MenuLinkRow to={paths.xpHistory} icon={<XpHistoryIcon />} label="XP 적립 내역" />
      </MenuSection>

      <MenuSection title="설정">
        <MenuControlRow icon={<RankingPublicIcon />} label="랭킹 공개">
          <ToggleSwitch
            label="랭킹 공개"
            labelHidden
            checked={rankingPublic}
            onChange={toggleRankingPublic}
          />
        </MenuControlRow>

        <MenuControlRow icon={<ThemeModeIcon />} label="화면 모드">
          <SegmentedTabs
            label="화면 모드"
            options={themeOptions}
            value={theme}
            onChange={setTheme}
          />
        </MenuControlRow>
      </MenuSection>

      <MenuSection title="계정">
        <MenuLinkRow
          to={paths.loginDevices}
          icon={<DevicesIcon />}
          label="로그인 기기 관리"
          note={`${loginDeviceCount}대`}
        />
        <MenuButtonRow
          onClick={() => setDialog('logout')}
          icon={<Logout22Icon />}
          label="로그아웃"
        />
        <MenuButtonRow
          onClick={() => setDialog('deleteAccount')}
          icon={<DeleteAccountIcon />}
          label="회원 탈퇴"
        />
      </MenuSection>

      <MenuSection title="고객센터">
        <MenuLinkRow
          to={paths.notices}
          icon={<NoticeIcon />}
          label="공지사항"
          note={unreadNoticeCount > 0 ? '새 공지' : undefined}
        />
        <MenuLinkRow to={paths.support} icon={<SupportIcon />} label="FAQ · 1:1 문의" />
        <MenuLinkRow to={paths.terms} icon={<TermsIcon />} label="약관 · 개인정보처리방침" />
      </MenuSection>

      {dialog === 'logout' && (
        <ConfirmDialog
          title="로그아웃할까요?"
          description="학습 기록은 그대로 남아 있어요."
          confirmLabel="로그아웃"
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            setDialog(null)
            await signOut.run()
            navigate(paths.login, { replace: true })
          }}
        />
      )}

      {dialog === 'deleteAccount' && (
        <ConfirmDialog
          title="정말 탈퇴할까요?"
          description="학습 기록, 오답노트, 내 단어팩, XP와 랭킹 정보가 모두 삭제되고 되돌릴 수 없어요. 같은 DataGSM 계정으로 다시 로그인하면 새 계정으로 시작해요."
          confirmLabel="탈퇴하기"
          destructive
          pending={deleteAccount.pending}
          error={
            deleteAccount.error === null ? null : '탈퇴하지 못했어요. 잠시 뒤 다시 시도해주세요.'
          }
          onClose={() => setDialog(null)}
          onConfirm={async () => {
            const result = await deleteAccount.run()
            if (result === null) return

            setDialog(null)
            clearTokens()
            navigate(paths.login, { replace: true })
          }}
        />
      )}
    </div>
  )
}
