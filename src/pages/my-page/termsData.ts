import type { Policy } from '@/api/policies'
import type { PolicyType } from '@/api/types'
import { shortDate } from '@/lib/datetime'

export type TermsDocId = 'terms' | 'privacy'

export type TermsClause = {
  heading: string
  body: string
}

export type TermsDoc = {
  title: string
  version: string
  effectiveDate: string
  clauses: TermsClause[]
}

export const termsTabOptions: { id: TermsDocId; label: string }[] = [
  { id: 'terms', label: '이용약관' },
  { id: 'privacy', label: '개인정보처리방침' },
]

export const policyTypeOf = (docId: TermsDocId): PolicyType =>
  docId === 'terms' ? 'TERMS' : 'PRIVACY'

const effectiveDate = (iso: string) => {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''

  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, '0')}.${String(date.getDate()).padStart(2, '0')} 시행`
}

const headingPattern = /^(제\d+조\s*\([^)]*\)|#{1,3}\s*.+|\d+\.\s*.+)$/

export function parseClauses(content: string): TermsClause[] {
  const lines = content.split('\n')
  const clauses: TermsClause[] = []

  lines.forEach((rawLine) => {
    const line = rawLine.trim()
    if (line === '') return

    if (headingPattern.test(line)) {
      clauses.push({ heading: line.replace(/^#{1,3}\s*/, ''), body: '' })
      return
    }

    const last = clauses[clauses.length - 1]

    if (last) last.body = last.body === '' ? line : `${last.body}\n${line}`
    else clauses.push({ heading: '', body: line })
  })

  return clauses
}

export const toTermsDoc = (policy: Policy): TermsDoc => ({
  title: policy.title,
  version: policy.version,
  effectiveDate: effectiveDate(policy.effectiveAt),
  clauses: parseClauses(policy.content),
})

export const policyHistoryLabel = (history: { version: string; effectiveAt: string }[]) =>
  history.map((entry) => `${entry.version} (${shortDate(entry.effectiveAt)})`).join(' · ')
