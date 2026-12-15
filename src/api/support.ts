import { request } from '@/lib/api'

export type Faq = {
  id: string
  category: string
  question: string
  answer: string
}

export type Notice = {
  id: string
  title: string
  pinned: boolean
  publishedAt: string
}

export type CursorPage<T> = {
  items: T[]
  nextCursor: string | null
}

export const getFaqs = () => request<Faq[]>({ method: 'GET', url: '/faqs' })

export const getNotices = (params?: { cursor?: string; size?: number }) =>
  request<CursorPage<Notice>>({ method: 'GET', url: '/notices', params })

export const getNotice = (noticeId: string) =>
  request<Notice & { body: string }>({
    method: 'GET',
    url: `/notices/${encodeURIComponent(noticeId)}`,
  })
