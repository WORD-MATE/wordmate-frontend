import { Link } from 'react-router-dom'
import { ChevronRightIcon } from '@/components/icons/WordmateIcons'
import PageTitle from '@/components/layout/PageTitle'
import { getNotices } from '@/api/support'
import { useApiQuery } from '@/hooks/useApiQuery'
import { toNoticeListItem } from '@/pages/my-page/noticesData'
import { noticeDetailPath, paths } from '@/routes/paths'

export default function NoticesPage() {
  const query = useApiQuery('notices', () => getNotices({ size: 50 }))
  const notices = (query.data?.items ?? []).map(toNoticeListItem)

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col">
      <PageTitle title="공지사항" backTo={paths.myPage} backLabel="마이페이지로 돌아가기" />

      {query.loading && (
        <p className="text-content-muted text-sm leading-[21px]">공지를 불러오고 있어요</p>
      )}

      {query.error && (
        <p role="status" className="text-content-muted text-sm leading-[21px]">
          공지를 불러오지 못했어요
        </p>
      )}

      {!query.loading && !query.error && notices.length === 0 && (
        <p className="bg-background-card text-content-secondary rounded-lg px-4 py-10 text-center text-sm leading-[21px]">
          등록된 공지가 없어요.
        </p>
      )}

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
