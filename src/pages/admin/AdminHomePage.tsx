import { Link } from 'react-router-dom'
import AdminIcon from '@/pages/admin/AdminIcon'
import { AdminPageHeader, AdminSection, AdminTag } from '@/pages/admin/AdminUi'
import { auditLogs, dailyActiveUsers, pendingCounts, shortDate } from '@/pages/admin/adminData'
import { columnsClass, noteTextClass, stackClass, textLinkClass } from '@/pages/admin/adminStyles'
import { paths } from '@/routes/paths'

const tasks = [
  { to: paths.adminReports, label: '미처리 신고', count: pendingCounts.reports },
  {
    to: `${paths.adminReports}?tab=suspicious`,
    label: '부정 의심 사용자',
    count: pendingCounts.suspicious,
  },
  { to: paths.adminInquiries, label: '답변 대기 문의', count: pendingCounts.inquiries },
  { to: paths.adminMorning, label: '검수 대기 문장', count: pendingCounts.morning },
  { to: paths.adminSeasons, label: '확정 대기 시즌', count: pendingCounts.seasonsPending },
  {
    to: paths.adminSeasons,
    label: '마감 실패 시즌',
    count: pendingCounts.seasonsFailed,
    urgent: true,
  },
  {
    to: paths.adminSystem,
    label: '실패한 배치 작업',
    count: pendingCounts.failedJobs,
    urgent: true,
  },
]

export default function AdminHomePage() {
  const max = Math.max(1, ...dailyActiveUsers.map((day) => day.count))
  const today = dailyActiveUsers[dailyActiveUsers.length - 1]
  const yesterday = dailyActiveUsers[dailyActiveUsers.length - 2]
  const diff = today.count - yesterday.count

  const metrics = [
    {
      label: '오늘 접속',
      value: today.count.toLocaleString(),
      unit: '명',
      note: `어제보다 ${Math.abs(diff)}명 ${diff < 0 ? '적어요' : '많아요'}`,
    },
    { label: '전체 학생', value: '412', unit: '명', note: 'DataGSM 기준' },
    { label: '이번 주 학습 문제', value: '18,240', unit: '개', note: '11.02부터' },
    { label: '이번 주 대결', value: '96', unit: '회', note: '11.02부터' },
  ]

  return (
    <div>
      <AdminPageHeader title="개요" description="11월 8일 토요일 18:00 기준" />

      <dl className="mb-12 grid grid-cols-2 gap-y-5 md:grid-cols-4">
        {metrics.map(({ label, value, unit, note }) => (
          <div
            key={label}
            className="md:[&+&]:border-border-default flex flex-col gap-1 pr-4 md:[&+&]:border-l md:[&+&]:pl-5"
          >
            <dt className="text-content-secondary text-[13px] leading-[19.5px]">{label}</dt>
            <dd className="text-content flex items-baseline gap-0.5 text-[26px] leading-[1.3] font-bold tracking-[-0.52px] tabular-nums">
              {value}
              <small className="text-content-muted text-sm font-medium">{unit}</small>
            </dd>
            <dd className={noteTextClass}>{note}</dd>
          </div>
        ))}
      </dl>

      <div className={columnsClass}>
        <div className={stackClass}>
          <AdminSection title="일별 접속자" count="최근 7일">
            <div
              role="img"
              aria-label="최근 7일 일별 접속자 수"
              className="grid h-[clamp(280px,28vh,400px)] grid-cols-7 gap-3 pt-6"
            >
              {dailyActiveUsers.map((day, index) => {
                const isToday = index === dailyActiveUsers.length - 1
                return (
                  <div key={day.date} className="flex flex-col items-center gap-2">
                    <div className="border-border-input flex w-full flex-1 items-end justify-center border-b">
                      <div
                        className={`relative min-h-0.5 w-full max-w-14 rounded-t-sm ${
                          isToday ? 'bg-brand' : 'bg-background-disabled'
                        }`}
                        style={{ height: `${(day.count / max) * 100}%` }}
                      >
                        <span
                          className={`absolute inset-x-0 bottom-[calc(100%+6px)] text-center text-xs tabular-nums ${
                            isToday ? 'text-content font-semibold' : 'text-content-muted'
                          }`}
                        >
                          {day.count}
                        </span>
                      </div>
                    </div>
                    <span
                      className={`text-xs tabular-nums ${
                        isToday ? 'text-content font-semibold' : 'text-content-muted'
                      }`}
                    >
                      {isToday ? '오늘' : day.date}
                    </span>
                  </div>
                )
              })}
            </div>
          </AdminSection>

          <AdminSection
            title="최근 관리자 작업"
            action={
              <Link to={paths.adminSystem} className={textLinkClass}>
                감사 로그
                <AdminIcon name="chevronRight" size={14} />
              </Link>
            }
          >
            <ul className="-mt-3">
              {auditLogs.slice(0, 5).map((log) => (
                <li
                  key={log.id}
                  className="[&+&]:border-border-default flex gap-4 py-3 text-sm [&+&]:border-t"
                >
                  <span className="text-content-muted w-22 shrink-0 text-[13px] tabular-nums">
                    {shortDate(log.at)}
                    {log.at.slice(10)}
                  </span>
                  <div className="min-w-0">
                    <p className="text-content font-medium">
                      {log.action}{' '}
                      <span className="text-content-secondary font-normal">· {log.target}</span>
                    </p>
                    <p className="text-content-muted pt-0.5 text-[13px]">
                      {log.admin}
                      {log.memo && ` · ${log.memo}`}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </AdminSection>
        </div>

        <AdminSection title="처리할 일" className="max-lg:order-first">
          <ul className="-mt-3">
            {tasks.map(({ to, label, count, urgent }) => (
              <li key={label} className="[&+&]:border-border-default [&+&]:border-t">
                <Link
                  to={to}
                  className={`hover:bg-background-subtle -mx-2 flex h-12 items-center gap-2 rounded-sm px-2 text-sm transition-colors ${
                    count === 0 ? 'text-content-muted' : 'text-content'
                  }`}
                >
                  <span className="flex-1">{label}</span>
                  {urgent && count > 0 ? (
                    <AdminTag tone="danger">{count}</AdminTag>
                  ) : (
                    <span
                      className={`text-[15px] tabular-nums ${count === 0 ? 'font-normal' : 'font-semibold'}`}
                    >
                      {count}
                    </span>
                  )}
                  <AdminIcon name="chevronRight" size={16} className="text-content-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </AdminSection>
      </div>
    </div>
  )
}
