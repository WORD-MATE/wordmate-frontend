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
import { unreadNoticeCount } from '@/pages/my-page/noticesData'
import ProfileCard from '@/pages/my-page/ProfileCard'
import RankingBadgesSection from '@/pages/my-page/RankingBadgesSection'
import {
  achievements,
  friendRequestCount,
  loginDeviceCount,
  themeOptions,
  type ThemeMode,
} from '@/pages/my-page/myPageData'
import { paths } from '@/routes/paths'

type OpenDialog = 'logout' | 'deleteAccount' | null

export default function MyPage() {
  const navigate = useNavigate()
  const [rankingPublic, setRankingPublic] = useState(true)
  const [theme, setTheme] = useState<ThemeMode>('light')
  const [dialog, setDialog] = useState<OpenDialog>(null)

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        마이페이지
      </h1>

      <ProfileCard />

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
          note={`${achievements.earned}/${achievements.total}`}
        />
        <MenuLinkRow to={paths.xpHistory} icon={<XpHistoryIcon />} label="XP 적립 내역" />
      </MenuSection>

      <MenuSection title="설정">
        <MenuControlRow icon={<RankingPublicIcon />} label="랭킹 공개">
          <ToggleSwitch
            label="랭킹 공개"
            labelHidden
            checked={rankingPublic}
            onChange={setRankingPublic}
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
          onConfirm={() => {
            setDialog(null)
            navigate(paths.login)
          }}
        />
      )}

      {dialog === 'deleteAccount' && (
        <ConfirmDialog
          title="정말 탈퇴할까요?"
          description="학습 기록, 오답노트, 내 단어팩, XP와 랭킹 정보가 모두 삭제되고 되돌릴 수 없어요. 같은 DataGSM 계정으로 다시 로그인하면 새 계정으로 시작해요."
          confirmLabel="탈퇴하기"
          destructive
          onClose={() => setDialog(null)}
          onConfirm={() => {
            setDialog(null)
            navigate(paths.login)
          }}
        />
      )}
    </div>
  )
}
