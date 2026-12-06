import type { XpIconId } from '@/components/icons/xpIcons'
import type { XpLog, XpSource } from '@/api/users'
import { clockTime, shortDate } from '@/lib/datetime'

export type XpCategory = 'study' | 'battle' | 'dailySentence' | 'mission' | 'adjustment'

export type XpEntry = {
  id: string
  category: XpCategory
  title: string
  time: string
  amount: number
}

export type XpDay = {
  date: string
  entries: XpEntry[]
}

export const xpCategoryLabel: Record<XpCategory, string> = {
  study: '학습',
  battle: '대결',
  dailySentence: '오늘의 문장',
  mission: '미션',
  adjustment: '운영 조정',
}

export const xpCategoryIcon: Record<XpCategory, XpIconId> = {
  study: 'study',
  battle: 'battle',
  dailySentence: 'dailySentence',
  mission: 'mission',
  adjustment: 'adjustment',
}

export type XpFilter = 'all' | 'study' | 'battle' | 'dailySentence' | 'mission'

export const xpFilterOptions: { id: XpFilter; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'study', label: '학습' },
  { id: 'battle', label: '대결' },
  { id: 'dailySentence', label: '오늘의 문장' },
  { id: 'mission', label: '미션' },
]

const categoryBySource: Record<XpSource, XpCategory> = {
  STUDY: 'study',
  PACK_COMPLETE: 'study',
  WRONG_NOTE_REVIEW: 'study',
  BATTLE: 'battle',
  CHALLENGE: 'battle',
  MORNING: 'dailySentence',
  MISSION: 'mission',
  ADMIN_ADJUST: 'adjustment',
}

export const formatXpAmount = (amount: number) => (amount > 0 ? `+${amount}` : `${amount}`)

export const dayTotal = (day: XpDay) =>
  day.entries.reduce((total, entry) => total + entry.amount, 0)

const dayKey = (value: Date | string) => {
  const target = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(target.getTime())) return ''

  const month = `${target.getMonth() + 1}`.padStart(2, '0')
  const day = `${target.getDate()}`.padStart(2, '0')
  return `${target.getFullYear()}-${month}-${day}`
}

const dayLabel = (iso: string, today: Date) =>
  dayKey(iso) === dayKey(today) ? `오늘 · ${shortDate(iso)}` : shortDate(iso)

export const toXpEntry = (log: XpLog): XpEntry => ({
  id: log.xpLogId,
  category: categoryBySource[log.source],
  title: log.title,
  time: clockTime(log.createdAt),
  amount: log.amount,
})

export function groupXpHistory(logs: XpLog[], today: Date = new Date()): XpDay[] {
  const days: XpDay[] = []

  logs.forEach((log) => {
    const label = dayLabel(log.createdAt, today)
    const day = days.find((candidate) => candidate.date === label)
    const entry = toXpEntry(log)

    if (day) day.entries.push(entry)
    else days.push({ date: label, entries: [entry] })
  })

  return days
}

export const filterXpDays = (days: XpDay[], filter: XpFilter): XpDay[] =>
  filter === 'all'
    ? days
    : days
        .map((day) => ({
          ...day,
          entries: day.entries.filter((entry) => entry.category === filter),
        }))
        .filter((day) => day.entries.length > 0)
