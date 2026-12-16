import type { ReportReason as ApiReportReason } from '@/api/social'
export type ReportReason = {
  id: string
  label: string
}

export const reportReasons: ReportReason[] = [
  { id: 'cheating', label: '부정 행위 (매크로·비정상적으로 빠른 정답)' },
  { id: 'reaction', label: '불쾌한 리액션' },
  { id: 'content', label: '부적절한 단어팩·단어' },
  { id: 'other', label: '기타' },
]

export const REPORT_DETAIL_MAX_LENGTH = 200

export const reportReasonCode: Record<string, ApiReportReason> = {
  cheating: 'CHEATING',
  reaction: 'OFFENSIVE_REACTION',
  content: 'INAPPROPRIATE_CONTENT',
  other: 'OTHER',
}
