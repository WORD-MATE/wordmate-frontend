import type { RecordDetail, RecordItem, RecordSummary } from '@/api/records'
import type { StatsPeriod, StudyDirection, StudyMode, StudySource } from '@/api/types'
import { clockTime, shortDate } from '@/lib/datetime'

export const periodOptions: { id: StatsPeriod; label: string }[] = [
  { id: 'TODAY', label: '오늘' },
  { id: 'WEEK', label: '주간' },
  { id: 'MONTH', label: '월간' },
]

export const modeLabel: Record<StudyMode, string> = {
  FLASHCARD: '플래시카드',
  CHOICE: '4지선다',
  TYPING: '직접 입력',
}

export const directionLabel: Record<StudyDirection, string> = {
  EN_TO_KO: '영→한',
  KO_TO_EN: '한→영',
}

export const sourceLabel: Record<StudySource, string> = {
  PACK: '단어팩',
  WRONG_NOTE: '오답노트',
  FAVORITE: '즐겨찾기',
  REVIEW: '오늘의 복습',
  RECORD_WRONG: '틀린 단어',
}

export const recordTitle = (record: RecordSummary) => record.pack.name ?? sourceLabel[record.source]

export const recordTotal = (record: RecordSummary) => record.correctCount + record.wrongCount

export const recordAccuracy = (record: RecordSummary) => {
  const total = recordTotal(record)
  if (record.accuracy !== null) return Math.round(record.accuracy)
  return total > 0 ? Math.round((record.correctCount / total) * 100) : 0
}

export const recordDate = (record: RecordSummary) => shortDate(record.completedAt)

export const recordTime = (record: RecordSummary) => clockTime(record.completedAt)

export const itemCorrect = (item: RecordItem) => item.correct ?? item.known ?? false

export const itemMeaning = (item: RecordItem) => item.meanings.join(', ')

export const wrongItems = (detail: RecordDetail) =>
  detail.items.filter((item) => !itemCorrect(item))

const WEEKDAYS = ['월', '화', '수', '목', '금', '토', '일']

export type WeeklyBar = {
  day: string
  count: number
  today: boolean
}

export function weeklyBars(
  series: { date: string; solvedCount: number }[],
  todayIso: string,
): WeeklyBar[] {
  return series.map((point) => {
    const date = new Date(`${point.date}T00:00:00`)
    const weekday = Number.isNaN(date.getTime()) ? '' : WEEKDAYS[(date.getDay() + 6) % 7]

    return { day: weekday, count: point.solvedCount, today: point.date === todayIso }
  })
}

export const monthKey = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}`

export const isoDate = (year: number, month: number, day: number) =>
  `${monthKey(year, month)}-${String(day).padStart(2, '0')}`

export type Today = { year: number; month: number; day: number }

export function todayOf(now: Date = new Date()): Today {
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }
}

export const todayIso = (today: Today) => isoDate(today.year, today.month, today.day)

export type CalendarCell = {
  day: number
  studied: boolean
  future: boolean
  isToday: boolean
}

export function buildCalendar(
  year: number,
  month: number,
  studiedDays: ReadonlySet<number>,
  today: Today,
): (CalendarCell | null)[] {
  const first = new Date(year, month - 1, 1)
  const leading = (first.getDay() + 6) % 7
  const days = new Date(year, month, 0).getDate()
  const cells: (CalendarCell | null)[] = Array.from({ length: leading }, () => null)

  for (let day = 1; day <= days; day += 1) {
    const past =
      year < today.year ||
      (year === today.year && (month < today.month || (month === today.month && day <= today.day)))

    cells.push({
      day,
      studied: studiedDays.has(day),
      future: !past,
      isToday: year === today.year && month === today.month && day === today.day,
    })
  }

  return cells
}

export function studiedDaysOf(days: { date: string; solvedCount: number }[]) {
  return new Set(
    days
      .filter((day) => day.solvedCount > 0)
      .map((day) => Number(day.date.slice(-2)))
      .filter((day) => Number.isFinite(day) && day > 0),
  )
}

export function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(year, month - 1 + delta, 1)
  return { year: date.getFullYear(), month: date.getMonth() + 1 }
}
