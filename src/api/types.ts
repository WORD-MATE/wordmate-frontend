export const MAX_PAGE_SIZE = 50

export type CursorPage<T> = {
  items: T[]
  nextCursor: string | null
}

export type CursorParams = {
  cursor?: string
  size?: number
}

export type UserRole = 'STUDENT' | 'TEACHER'

export type StudyMode = 'FLASHCARD' | 'CHOICE' | 'TYPING'

export type StudyDirection = 'EN_TO_KO' | 'KO_TO_EN'

export type StudySource = 'PACK' | 'WRONG_NOTE' | 'FAVORITE' | 'REVIEW' | 'RECORD_WRONG'

export type MemoryStatus = 'NEW' | 'LEARNING' | 'MEMORIZED'

export type PolicyType = 'TERMS' | 'PRIVACY' | 'MARKETING'

export type RankingPeriod = 'WEEKLY' | 'MONTHLY' | 'ALL'

export type RankingScope = 'SCHOOL' | 'GRADE' | 'CLASS' | 'FRIENDS'

export type StatsPeriod = 'TODAY' | 'WEEK' | 'MONTH'

export type ClientPlatform = 'IOS' | 'ANDROID' | 'WEB'

export type UserSummary = {
  userId: string
  name: string
  grade: number | null
  classNo: number | null
  avatarId: string
  tier: string | null
}

export type LevelInfo = {
  level: number
  tier: string
  totalXp: number
  currentLevelXp: number
  nextLevelXp: number | null
}

export type TeacherClass = {
  classId: string
  grade: number
  classNo: number
}

export type Me = {
  userId: string
  name: string
  studentNumber: string | null
  grade: number | null
  classNo: number | null
  number: number | null
  role: UserRole
  isAdmin: boolean
  avatarId: string
  representativeBadgeId: string | null
  rankingPublic: boolean
  rankingOnboarded: boolean
  level: LevelInfo
  teacherClasses: TeacherClass[]
}

export type PackSummary = {
  packId: string
  type: 'DEFAULT' | 'MINE'
  name: string
  description: string | null
  categoryId: string | null
  wordCount: number
  progress: { studied: number; total: number }
  lastStudiedAt: string | null
  shared: boolean
}

export type XpResult = {
  earned: number
  blockedReason: string | null
  todayTotal: number
}
