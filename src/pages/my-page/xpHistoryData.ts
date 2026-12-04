import type { XpIconId } from '@/components/icons/xpIcons'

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

export const xpSummary = {
  totalXp: 2340,
  todayXp: 49,
  dailyLimit: 500,
}

export const xpHistory: XpDay[] = [
  {
    date: '오늘 · 11월 8일',
    entries: [
      {
        id: 'xp-1',
        category: 'study',
        title: '수능 필수 영단어 Day 12 · 4지선다 17/20',
        time: '07:40',
        amount: 34,
      },
      {
        id: 'xp-2',
        category: 'mission',
        title: '미션 완료 · 대결 1회 참여',
        time: '07:20',
        amount: 15,
      },
    ],
  },
  {
    date: '11월 7일 (토)',
    entries: [
      {
        id: 'xp-3',
        category: 'battle',
        title: '대결 1위 · 수능 필수 영단어 Day 12',
        time: '21:10',
        amount: 30,
      },
      {
        id: 'xp-4',
        category: 'study',
        title: '중간고사 대비 · 직접 입력 9/15',
        time: '12:20',
        amount: 18,
      },
      {
        id: 'xp-5',
        category: 'dailySentence',
        title: '오늘의 문장 퀴즈 완료',
        time: '07:50',
        amount: 10,
      },
    ],
  },
  {
    date: '11월 6일 (금)',
    entries: [
      {
        id: 'xp-6',
        category: 'battle',
        title: '대결 3위 · 교과서 2학년 3단원',
        time: '20:40',
        amount: 5,
      },
      {
        id: 'xp-7',
        category: 'adjustment',
        title: '대결 오류로 빠진 XP 보정',
        time: '10:00',
        amount: 25,
      },
      {
        id: 'xp-8',
        category: 'dailySentence',
        title: '오늘의 문장 퀴즈 완료',
        time: '07:45',
        amount: 10,
      },
    ],
  },
  {
    date: '11월 5일 (목)',
    entries: [
      { id: 'xp-9', category: 'battle', title: '빠른 대결 2위', time: '19:30', amount: 5 },
      {
        id: 'xp-10',
        category: 'study',
        title: '교과서 2학년 3단원 · 플래시카드 21/24',
        time: '11:10',
        amount: 21,
      },
      {
        id: 'xp-11',
        category: 'mission',
        title: '미션 완료 · 단어 20개 학습',
        time: '09:00',
        amount: 20,
      },
    ],
  },
  {
    date: '11월 4일 (수)',
    entries: [
      {
        id: 'xp-12',
        category: 'study',
        title: '수능 필수 영단어 Day 11 · 4지선다 19/20',
        time: '08:30',
        amount: 38,
      },
    ],
  },
  {
    date: '11월 3일 (화)',
    entries: [
      {
        id: 'xp-13',
        category: 'battle',
        title: '대결 중 나감 · IT 기술 영어',
        time: '18:00 · 대결 중 나가서 XP 없음',
        amount: 0,
      },
    ],
  },
  {
    date: '11월 2일 (월)',
    entries: [
      {
        id: 'xp-14',
        category: 'adjustment',
        title: '반복 대결 점수 회수',
        time: '15:00',
        amount: -40,
      },
    ],
  },
]

export const formatXpAmount = (amount: number) => (amount > 0 ? `+${amount}` : `${amount}`)

export const dayTotal = (day: XpDay) =>
  day.entries.reduce((total, entry) => total + entry.amount, 0)

export function filterXpHistory(filter: XpFilter): XpDay[] {
  if (filter === 'all') return xpHistory

  return xpHistory
    .map((day) => ({ ...day, entries: day.entries.filter((entry) => entry.category === filter) }))
    .filter((day) => day.entries.length > 0)
}
