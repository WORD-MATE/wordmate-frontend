import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import { notices } from '@/pages/my-page/noticesData'
import { noticeDetailPath, paths } from '@/routes/paths'

export default function NoticesPage() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col">
      <PageTitle title="공지사항" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      <ul aria-label="공지 목록" className="bg-background-card flex flex-col rounded-lg px-5 py-1">
        {notices.map((notice) => (
          <li key={notice.id} className="border-border-default border-b last:border-b-0">
            <Link
              to={noticeDetailPath(notice.id)}
              className="hover:bg-background-subtle -mx-3 flex min-h-[72px] items-center gap-3 rounded-md px-3 py-3.5"
            >
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="flex items-center gap-2">
                  {notice.pinned && (
                    <span className="bg-brand text-content-on-accent flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
                      고정
                    </span>
                  )}
                  <span className="text-content truncate text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                    {notice.title}
                  </span>
                  {notice.unread && (
                    <>
                      <span
                        aria-hidden="true"
                        className="bg-brand size-1.5 shrink-0 rounded-[3px]"
                      />
                      <span className="sr-only">새 공지</span>
                    </>
                  )}
                </span>
                <span className="text-content-muted text-[13px] leading-[19.5px] tracking-[-0.15px]">
                  {notice.date}
                </span>
              </span>

              <ChevronRightIcon />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
