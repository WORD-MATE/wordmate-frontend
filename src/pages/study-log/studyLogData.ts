export type StudyPeriod = 'today' | 'weekly' | 'monthly' | 'all'

export type StudySummary = {
  words: number
  answers: number
  accuracy: number
}

export type SessionMode = '4지선다' | '플래시카드' | '직접 입력'

export type SessionDirection = '영→한' | '한→영'

export type StudySession = {
  id: string
  mode: SessionMode
  date: string
  time: string
  packName: string
  total: number
  correct: number
  direction: SessionDirection
  xp: number
}

export type SessionWord = {
  id: string
  word: string
  meaning: string
  correct: boolean
}

export const periodOptions: { id: StudyPeriod; label: string }[] = [
  { id: 'today', label: '오늘' },
  { id: 'weekly', label: '주간' },
  { id: 'monthly', label: '월간' },
  { id: 'all', label: '전체' },
]

export const summaryByPeriod: Record<StudyPeriod, StudySummary> = {
  today: { words: 36, answers: 48, accuracy: 87.5 },
  weekly: { words: 150, answers: 212, accuracy: 82.1 },
  monthly: { words: 486, answers: 702, accuracy: 80.4 },
  all: { words: 1840, answers: 2615, accuracy: 78.9 },
}

export type WeeklyBar = {
  day: string
  words: number
  today?: boolean
}

export const weeklyChart: WeeklyBar[] = [
  { day: '월', words: 32 },
  { day: '화', words: 18 },
  { day: '수', words: 0 },
  { day: '목', words: 40 },
  { day: '금', words: 24 },
  { day: '토', words: 36, today: true },
  { day: '일', words: 0 },
]

export const studySessions: StudySession[] = [
  {
    id: 'session-12',
    mode: '4지선다',
    date: '11월 8일',
    time: '16:40',
    packName: '수능 필수 영단어 Day 12',
    total: 20,
    correct: 17,
    direction: '영→한',
    xp: 17,
  },
  {
    id: 'session-11',
    mode: '직접 입력',
    date: '11월 7일',
    time: '21:05',
    packName: '중간고사 대비',
    total: 15,
    correct: 9,
    direction: '한→영',
    xp: 9,
  },
  {
    id: 'session-10',
    mode: '플래시카드',
    date: '11월 5일',
    time: '09:20',
    packName: '교과서 2학년 3단원',
    total: 24,
    correct: 21,
    direction: '영→한',
    xp: 21,
  },
  {
    id: 'session-09',
    mode: '4지선다',
    date: '11월 4일',
    time: '18:12',
    packName: '수능 필수 영단어 Day 11',
    total: 20,
    correct: 19,
    direction: '한→영',
    xp: 19,
  },
]

export const sessionWords: SessionWord[] = [
  { id: 'w-01', word: 'abandon', meaning: '버리다, 포기하다', correct: true },
  { id: 'w-02', word: 'accurate', meaning: '정확한', correct: false },
  { id: 'w-03', word: 'achieve', meaning: '성취하다, 이루다', correct: true },
  { id: 'w-04', word: 'adapt', meaning: '적응하다, 각색하다', correct: true },
  { id: 'w-05', word: 'adequate', meaning: '충분한, 적절한', correct: true },
  { id: 'w-06', word: 'analyze', meaning: '분석하다', correct: true },
  { id: 'w-07', word: 'anticipate', meaning: '예상하다, 기대하다', correct: true },
  { id: 'w-08', word: 'apparent', meaning: '명백한, 겉보기의', correct: false },
  { id: 'w-09', word: 'assume', meaning: '가정하다, 떠맡다', correct: true },
  { id: 'w-10', word: 'attempt', meaning: '시도하다, 시도', correct: true },
  { id: 'w-11', word: 'benefit', meaning: '이익, 이익을 주다', correct: true },
  { id: 'w-12', word: 'capable', meaning: '유능한, ~할 수 있는', correct: true },
  { id: 'w-13', word: 'circumstance', meaning: '상황, 환경', correct: false },
  { id: 'w-14', word: 'commit', meaning: '저지르다, 전념하다', correct: true },
  { id: 'w-15', word: 'complex', meaning: '복잡한, 복합 건물', correct: true },
  { id: 'w-16', word: 'concept', meaning: '개념', correct: true },
  { id: 'w-17', word: 'conclude', meaning: '결론을 내리다', correct: true },
  { id: 'w-18', word: 'conduct', meaning: '수행하다, 행동', correct: true },
  { id: 'w-19', word: 'consist', meaning: '구성되다', correct: true },
  { id: 'w-20', word: 'constant', meaning: '끊임없는, 상수', correct: true },
]

const extraWords: SessionWord[] = [
  { id: 'w-21', word: 'contrast', meaning: '대조, 대조하다', correct: true },
  { id: 'w-22', word: 'convince', meaning: '설득하다, 확신시키다', correct: true },
  { id: 'w-23', word: 'declare', meaning: '선언하다, 신고하다', correct: true },
  { id: 'w-24', word: 'decline', meaning: '거절하다, 감소하다', correct: true },
]

export const streak = {
  current: 4,
  longest: 123,
}

export const today = { year: 2026, month: 11, day: 8 }

export const studiedDays: Record<string, number[]> = {
  '2026-11': [1, 2, 3, 5, 6, 7, 8],
  '2026-10': [2, 3, 9, 10, 14, 15, 16, 21, 22, 28, 29, 30],
}

export const monthKey = (year: number, month: number) => `${year}-${String(month).padStart(2, '0')}`

export type CalendarCell = {
  day: number
  studied: boolean
  future: boolean
  isToday: boolean
}

export function buildCalendar(year: number, month: number): (CalendarCell | null)[] {
  const first = new Date(year, month - 1, 1)
  const leading = (first.getDay() + 6) % 7
  const days = new Date(year, month, 0).getDate()
  const studied = studiedDays[monthKey(year, month)] ?? []
  const cells: (CalendarCell | null)[] = Array.from({ length: leading }, () => null)

  for (let day = 1; day <= days; day += 1) {
    const past =
      year < today.year ||
      (year === today.year && (month < today.month || (month === today.month && day <= today.day)))

    cells.push({
      day,
      studied: studied.includes(day),
      future: !past,
      isToday: year === today.year && month === today.month && day === today.day,
    })
  }

  return cells
}

export function shiftMonth(year: number, month: number, delta: number) {
  const date = new Date(year, month - 1 + delta, 1)
  return { year: date.getFullYear(), month: date.getMonth() + 1 }
}

export const accuracyOf = (session: Pick<StudySession, 'correct' | 'total'>) =>
  Math.round((session.correct / session.total) * 100)

export const wrongCountOf = (session: Pick<StudySession, 'correct' | 'total'>) =>
  session.total - session.correct

export const findSession = (sessionId: string) =>
  studySessions.find((session) => session.id === sessionId) ?? null

export function wordsOfSession(session: StudySession): SessionWord[] {
  if (session.id === studySessions[0].id) return sessionWords

  const pool = [...sessionWords, ...extraWords]
  const wrong = wrongCountOf(session)
  const wrongIndexes = new Set(
    Array.from({ length: wrong }, (_, index) =>
      Math.floor(((index + 1) * session.total) / (wrong + 1)),
    ),
  )

  return Array.from({ length: session.total }, (_, index) => ({
    ...pool[index % pool.length],
    id: `${session.id}-${index}`,
    correct: !wrongIndexes.has(index),
  }))
}
