import type { NoticeDetail, NoticeSummary } from '@/api/support'

export type NoticeListItem = {
  id: string
  pinned: boolean
  unread: boolean
  title: string
  date: string
}

export const noticeDate = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

export const toNoticeListItem = (notice: NoticeSummary): NoticeListItem => ({
  id: notice.noticeId,
  pinned: notice.pinned,
  unread: !notice.read,
  title: notice.title,
  date: noticeDate(notice.createdAt),
})

export const noticeParagraphs = (notice: NoticeDetail) =>
  notice.content.split(/\n{2,}/).filter((paragraph) => paragraph.trim() !== '')
