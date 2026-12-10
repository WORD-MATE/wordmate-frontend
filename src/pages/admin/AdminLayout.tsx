import { useEffect, useRef } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import AdminIcon, { type AdminIconName } from '@/pages/admin/AdminIcon'
import { BrandLockup } from '@/components/icons/WordmateIcons'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'
import { pendingCounts } from '@/pages/admin/adminData'
import { currentUser, type SessionUser } from '@/pages/admin/adminSession'
import { paths } from '@/routes/paths'

type MenuItem = {
  to: string
  label: string
  icon: AdminIconName
  count?: number
  urgent?: boolean
}

const menuGroups: { label: string; items: MenuItem[] }[] = [
  { label: '', items: [{ to: paths.admin, label: '개요', icon: 'chart' }] },
  {
    label: '사용자',
    items: [
      { to: paths.adminUsers, label: '사용자 관리', icon: 'users' },
      { to: paths.adminReports, label: '신고·제재', icon: 'report', count: pendingCounts.reports },
      {
        to: paths.adminInquiries,
        label: '1:1 문의',
        icon: 'inquiry',
        count: pendingCounts.inquiries,
      },
    ],
  },
  {
    label: '콘텐츠',
    items: [
      { to: paths.adminMorning, label: '오늘의 문장', icon: 'sun', count: pendingCounts.morning },
      { to: paths.adminForbiddenWords, label: '금칙어', icon: 'filter' },
      { to: paths.adminNotices, label: '공지·FAQ·약관', icon: 'notice' },
    ],
  },
  {
    label: '운영',
    items: [
      {
        to: paths.adminSeasons,
        label: '시즌 마감',
        icon: 'trophy',
        count: pendingCounts.seasonsPending + pendingCounts.seasonsFailed,
        urgent: pendingCounts.seasonsFailed > 0,
      },
      {
        to: paths.adminSystem,
        label: '시스템',
        icon: 'settings',
        count: pendingCounts.failedJobs,
        urgent: true,
      },
    ],
  },
]

export default function AdminLayout({ sessionUser = currentUser }: { sessionUser?: SessionUser }) {
  if (!sessionUser.isAdmin) return <Navigate to={paths.home} replace />
  return <AdminShell adminName={sessionUser.name} />
}

function AdminShell({ adminName }: { adminName: string }) {
  const { pathname } = useLocation()
  const navRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return
    nav.scrollLeft = link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2
  }, [pathname])

  return (
    <AdminToastProvider>
      <div className="bg-background min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="bg-background border-border-default lg:bg-background-card sticky top-0 z-20 flex flex-col border-b lg:h-dvh lg:border-b-0">
          <div className="flex h-14 items-center gap-2 px-4 lg:h-16 lg:px-5">
            <Link to={paths.admin} aria-label="관리자 개요로" className="shrink-0">
              <BrandLockup />
            </Link>
            <span className="text-content-muted text-[13px] font-medium">관리자</span>
            <Link
              to={paths.home}
              className="text-content-muted hover:bg-background-subtle hover:text-content -mr-2 ml-auto inline-flex items-center gap-1 rounded-sm px-2 py-1 text-[13px] font-medium lg:hidden"
            >
              서비스로
              <AdminIcon name="chevronRight" size={14} />
            </Link>
          </div>

          <nav
            ref={navRef}
            aria-label="관리자 메뉴"
            className="flex [scrollbar-width:none] gap-1 overflow-x-auto px-3 pb-2 lg:flex-1 lg:flex-col lg:gap-6 lg:overflow-y-auto lg:pt-2 lg:pb-4"
          >
            {menuGroups.map((group) => (
              <div
                key={group.label || 'overview'}
                className="contents lg:flex lg:flex-col lg:gap-0.5"
              >
                {group.label && (
                  <p className="text-content-muted hidden px-3 pb-2 text-xs font-medium lg:block">
                    {group.label}
                  </p>
                )}
                {group.items.map(({ to, label, icon, count, urgent }) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === paths.admin}
                    className={({ isActive }) =>
                      `flex h-9 shrink-0 items-center gap-2 rounded-md px-3 text-sm whitespace-nowrap transition-colors lg:gap-2.5 ${
                        isActive
                          ? 'bg-background-disabled text-content font-semibold'
                          : 'text-content-secondary hover:bg-background-subtle hover:text-content font-medium'
                      }`
                    }
                  >
                    <span className="hidden shrink-0 lg:flex">
                      <AdminIcon name={icon} size={18} />
                    </span>
                    <span>{label}</span>
                    {count ? (
                      <span
                        className={`ml-auto tabular-nums ${
                          urgent
                            ? 'bg-error grid h-5 min-w-5 place-items-center rounded-sm px-1.5 text-xs font-semibold text-white'
                            : 'text-content-muted text-[13px] font-medium'
                        }`}
                      >
                        <span aria-hidden="true">{count}</span>
                        <span className="sr-only">{`, 처리 대기 ${count}건`}</span>
                      </span>
                    ) : null}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="border-border-default mx-3 hidden items-center gap-2 border-t px-2 py-4 text-sm lg:flex">
            <b className="text-content flex-1 font-semibold">{adminName}</b>
            <Link
              to={paths.home}
              className="text-content-muted hover:bg-background-subtle hover:text-content -mx-1.5 -my-1 inline-flex items-center gap-0.5 rounded-sm px-1.5 py-1 text-[13px] font-medium"
            >
              서비스로
              <AdminIcon name="chevronRight" size={14} />
            </Link>
          </div>
        </aside>

        <main className="mx-auto w-full max-w-[1680px] px-4 pt-6 pb-18 lg:px-12 lg:pt-10 lg:pb-24 xl:px-16 xl:pt-12">
          <div key={pathname} className="animate-page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </AdminToastProvider>
  )
}
