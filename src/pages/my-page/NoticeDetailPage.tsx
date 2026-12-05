import { Link, useParams } from 'react-router-dom'
import PageTitle from '@/components/layout/PageTitle'
import { getNotice } from '@/api/support'
import { useApiQuery } from '@/hooks/useApiQuery'
import { noticeDate, noticeParagraphs } from '@/pages/my-page/noticesData'
import { paths } from '@/routes/paths'

export default function NoticeDetailPage() {
  const { noticeId = '' } = useParams()
  const query = useApiQuery(`notices/${noticeId}`, () => getNotice(noticeId))
  const notice = query.data

  if (query.loading) {
    return (
      <p role="status" className="text-content-muted py-20 text-center text-sm leading-[21px]">
        공지를 불러오고 있어요
      </p>
    )
  }

  if (!notice) {
    return (
      <section className="flex flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-content text-xl font-bold">공지를 찾을 수 없어요</h1>
        <p className="text-content-secondary text-sm">목록에서 다른 공지를 선택해주세요.</p>
        <Link
          to={paths.notices}
          className="text-content mt-2 rounded-md px-4 py-2 font-semibold underline"
        >
          공지사항으로
        </Link>
      </section>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col">
      <PageTitle title="공지사항" backTo={paths.notices} backLabel="공지사항 목록으로 돌아가기" />

      <article className="flex flex-col">
        {notice.pinned && (
          <p>
            <span className="bg-brand text-content-on-accent inline-flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
              고정
            </span>
          </p>
        )}

        <h2 className="text-content pt-2 text-xl leading-[30px] font-extrabold tracking-[-0.4px]">
          {notice.title}
        </h2>
        <p className="text-content-muted pt-1 text-[13px] leading-[19.5px] tracking-[-0.15px]">
          {noticeDate(notice.createdAt)}
        </p>

        <div className="border-border-default mt-5 flex flex-col gap-5 border-t pt-6">
          {noticeParagraphs(notice).map((paragraph) => (
            <p
              key={paragraph}
              className="text-content-secondary text-sm leading-[23.8px] tracking-[-0.15px] whitespace-pre-line"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </div>
  )
}
