import type {
  Faq,
  FaqCategory as ApiFaqCategory,
  InquiryDetail,
  InquirySummary,
  InquiryType as ApiInquiryType,
} from '@/api/support'

export type FaqCategory = 'account' | 'study' | 'battle'

export type FaqItem = {
  id: string
  category: FaqCategory
  question: string
  answer: string
}

export const faqCategoryOptions: { id: 'all' | FaqCategory; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'account', label: '계정' },
  { id: 'study', label: '학습' },
  { id: 'battle', label: '대결·랭킹' },
]

const faqCategoryOf = (category: ApiFaqCategory): FaqCategory => {
  if (category === 'ACCOUNT') return 'account'
  if (category === 'BATTLE_RANKING') return 'battle'
  return 'study'
}

export const toFaqItem = (faq: Faq): FaqItem => ({
  id: faq.faqId,
  category: faqCategoryOf(faq.category),
  question: faq.question,
  answer: faq.answer,
})

export type InquiryType = 'account' | 'study' | 'battle' | 'bug' | 'etc'

export const inquiryTypeLabel: Record<InquiryType, string> = {
  account: '계정',
  study: '학습',
  battle: '대결·랭킹',
  bug: '오류 신고',
  etc: '기타',
}

export const inquiryTypeOptions = Object.entries(inquiryTypeLabel).map(([id, label]) => ({
  id: id as InquiryType,
  label,
}))

export const apiInquiryType: Record<InquiryType, ApiInquiryType> = {
  account: 'ACCOUNT',
  study: 'STUDY',
  battle: 'BATTLE_RANKING',
  bug: 'BUG',
  etc: 'OTHER',
}

const inquiryTypeOf = (type: ApiInquiryType): InquiryType => {
  if (type === 'ACCOUNT') return 'account'
  if (type === 'STUDY') return 'study'
  if (type === 'BATTLE_RANKING') return 'battle'
  if (type === 'BUG') return 'bug'
  return 'etc'
}

export type Inquiry = {
  id: string
  type: InquiryType
  title: string
  date: string
  answered: boolean
}

export type InquiryBody = {
  body: string
  reply?: { date: string; body: string }
}

export const INQUIRY_BODY_MAX_LENGTH = 1000
export const INQUIRY_BODY_MIN_LENGTH = 10

export const supportDate = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')}`
}

export const toInquiry = (inquiry: InquirySummary): Inquiry => ({
  id: inquiry.inquiryId,
  type: inquiryTypeOf(inquiry.type),
  title: inquiry.title,
  date: supportDate(inquiry.createdAt),
  answered: inquiry.status === 'ANSWERED',
})

export const toInquiryBody = (inquiry: InquiryDetail): InquiryBody => ({
  body: inquiry.content,
  reply:
    inquiry.answer === null
      ? undefined
      : { date: supportDate(inquiry.answer.answeredAt), body: inquiry.answer.content },
})

export const inquiryStatusLabel = (inquiry: Inquiry) =>
  inquiry.answered ? '답변 완료' : '답변 대기'
