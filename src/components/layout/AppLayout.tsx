import { useCallback, useEffect, useState } from 'react'
import { Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { logout } from '@/api/auth'
import { readAllNotifications, readNotification } from '@/api/notifications'
import { hasSession, subscribeSession } from '@/lib/session'
import {
  BattleNavIcon,
  HomeNavIcon,
  MyPageNavIcon,
  RankingNavIcon,
  WordPackNavIcon,
} from '@/components/icons/WordmateNavIcons'
import Header from '@/components/layout/Header'
import { useAuth } from '@/lib/useAuth'
import { useUnreadCount } from '@/hooks/queries'
import { paths } from '@/routes/paths'

const bottomNavItems = [
  { to: paths.home, label: '홈', Icon: HomeNavIcon },
  { to: paths.wordPacks, label: '단어팩', Icon: WordPackNavIcon },
  { to: paths.battle, label: '대결', Icon: BattleNavIcon },
  { to: paths.ranking, label: '랭킹', Icon: RankingNavIcon },
  { to: paths.myPage, label: '마이', Icon: MyPageNavIcon },
]

export default function AppLayout() {
  const [signedIn, setSignedIn] = useState(hasSession)

  useEffect(() => subscribeSession(() => setSignedIn(hasSession())), [])

  if (!signedIn) return <Navigate to={paths.login} replace />

  return <AppShell />
}

function AppShell() {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { data: unread } = useUnreadCount()

  const userName = user?.name ?? ''
  const tier = user?.level?.tier ?? ''
  const level = user?.level?.level ?? 0
  const grade = user?.grade
  const classNo = user?.classNo
  const userCaption =
    grade && classNo ? `${grade}학년 ${classNo}반 · Lv.${level} ${tier}` : `Lv.${level} ${tier}`

  const handleLogout = useCallback(async () => {
    await logout().catch(() => {})
    window.location.href = '/login'
  }, [])

  return (
    <div className="bg-background min-h-dvh">
      <Header
        userName={userName}
        userCaption={userCaption}
        notifications={[]}
        wrongNoteCount={unread?.count ?? 0}
        onReadAll={() => void readAllNotifications()}
        onReadNotification={(id) => void readNotification(id)}
        onLogout={handleLogout}
      />
      <main className="desktop:px-10 desktop:pb-16 mx-auto w-full max-w-[1240px] px-5 pt-4 pb-[92px] sm:px-6 sm:pt-8">
        <div key={pathname} className="animate-page-enter">
          <Outlet />
        </div>
      </main>
      <nav
        aria-label="하단 메뉴"
        className="border-border-default fixed right-0 bottom-0 left-0 z-30 grid h-16 grid-cols-5 border-t bg-white/95 backdrop-blur sm:hidden"
      >
        {bottomNavItems.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === paths.home}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 text-[10px] font-semibold ${isActive ? 'text-content' : 'text-content-muted'}`
            }
          >
            <Icon />
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
