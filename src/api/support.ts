import { request } from '@/lib/api'
import type { CursorPage, CursorParams } from '@/api/types'

export type FaqCategory = 'ACCOUNT' | 'STUDY' | 'BATTLE_RANKING' | 'OTHER'

export type InquiryType = 'ACCOUNT' | 'STUDY' | 'BATTLE_RANKING' | 'BUG' | 'OTHER'

export type Faq = {
  faqId: string
  category: FaqCategory
  question: string
  answer: string
  order: number
}

export type NoticeSummary = {
  noticeId: string
  title: string
  pinned: boolean
  read: boolean
  createdAt: string
}

export type NoticeDetail = {
  noticeId: string
  title: string
  content: string
  pinned: boolean
  createdAt: string
  updatedAt: string | null
}

export type InquirySummary = {
  inquiryId: string
  type: InquiryType
  title: string
  status: 'RECEIVED' | 'ANSWERED'
  createdAt: string
}

export type InquiryDetail = InquirySummary & {
  content: string
  images: { imageId: string; url: string }[]
  answer: { content: string; answeredAt: string } | null
}

export const getFaqs = (category?: FaqCategory) =>
  request<Faq[]>({ method: 'GET', url: '/faqs', params: category ? { category } : undefined })

export const getNotices = (params?: CursorParams) =>
  request<CursorPage<NoticeSummary>>({ method: 'GET', url: '/notices', params })

export const getNotice = (noticeId: string) =>
  request<NoticeDetail>({ method: 'GET', url: `/notices/${noticeId}` })

export const getInquiries = (params?: CursorParams) =>
  request<CursorPage<InquirySummary>>({ method: 'GET', url: '/inquiries', params })

export const getInquiry = (inquiryId: string) =>
  request<InquiryDetail>({ method: 'GET', url: `/inquiries/${inquiryId}` })

export function createInquiry(
  body: { type: InquiryType; title: string; content: string; images?: File[] },
  idempotencyKey: string,
) {
  const form = new FormData()
  form.append('type', body.type)
  form.append('title', body.title)
  form.append('content', body.content)
  body.images?.forEach((image) => form.append('images', image))

  return request<{ inquiryId: string }>({
    method: 'POST',
    url: '/inquiries',
    data: form,
    headers: { 'Content-Type': 'multipart/form-data', 'Idempotency-Key': idempotencyKey },
  })
}
