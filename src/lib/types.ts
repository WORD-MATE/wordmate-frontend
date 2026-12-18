export type LevelInfo = {
  level: number
  tier: string
  currentXp: number
  requiredXp: number
}

export type Me = {
  userId: string
  name: string
  studentNumber: string | null
  grade: number | null
  classNo: number | null
  number: number | null
  role: string
  isAdmin: boolean
  avatarId: string
  representativeBadgeId: string | null
  rankingPublic: boolean
  rankingOnboarded: boolean
  level: LevelInfo
  teacherClasses: { classId: string; grade: number; classNo: number }[]
}

export type LoginResponse = {
  accessToken: string | null
  refreshToken: string | null
  expiresIn: number
  nextStep: 'NONE' | 'AGREEMENT' | 'PROFILE'
  user: Me
}

export type TokenResponse = {
  accessToken: string | null
  refreshToken: string | null
  expiresIn: number
}

export type AppStatus = {
  maintenance: { active: boolean; message?: string } | null
  update: { required: boolean; latestVersion?: string } | null
  serverTime: string
}

// Home
export type HomeMorning = {
  date: string
  sentence: string
  translation: string
  completed: boolean
}

export type HomeReview = {
  wrongCount: number
  graduatedToday: number
}

export type HomeContinueStudy = {
  packId: string
  packName: string
  mode: string
  progress: number
  remaining: number
}

export type HomeStreak = {
  current: number
  todayDone: boolean
}

export type HomeMission = {
  missionId: string
  title: string
  progress: number
  target: number
  status: string
}

export type HomeMyWeeklyRank = {
  rank: number | null
  change: number | null
  xp: number
}

export type HomeData = {
  morning: HomeMorning | null
  review: HomeReview | null
  continueStudy: HomeContinueStudy | null
  streak: HomeStreak | null
  missions: HomeMission[]
  myWeeklyRank: HomeMyWeeklyRank | null
  recommendedPacks: PackSummary[]
}

// Packs
export type PackCategory = {
  categoryId: string
  name: string
}

export type PackProgress = {
  memorized: number
  learning: number
  newCount: number
  total: number
  percent: number
}

export type PackSummary = {
  packId: string
  type: 'DEFAULT' | 'CUSTOM'
  name: string
  description: string | null
  categoryId: string | null
  wordCount: number
  progress: PackProgress
  lastStudiedAt: string | null
  shared: boolean
}

export type PackDetail = PackSummary & {
  editable: boolean
  memoryStatusCount: { memorized: number; learning: number; new: number }
  share: { shareCode: string; sharedAt: string } | null
}

export type Paginated<T> = {
  items: T[]
  nextCursor: string | null
}

// Words
export type WordSummary = {
  wordId: string
  english: string
  korean: string
  example?: string
  memoryStatus: 'NEW' | 'LEARNING' | 'MEMORIZED'
  favorite: boolean
  wrongCount: number
}

// Ranking
export type UserSummary = {
  userId: string
  name: string
  avatarId: string
  grade: number | null
  classNo: number | null
}

export type RankingEntry = {
  rank: number
  user: UserSummary
  xp: number
}

export type RankingPage = {
  items: RankingEntry[]
  nextCursor: string | null
  available: boolean
  updatedAt: string
}

export type MyRanking = {
  rank: number | null
  topPercent: number | null
  xp: number
  gapToNext: number | null
  change: number | null
  rankingPublic: boolean
}

// Morning
export type MorningKeyword = {
  index: number
  english: string
  meanings: string[]
  example: string
  highlight: string
}

export type MorningQuiz = {
  index: number
  type: string
  question: string
  choices: string[] | null
  answers: string[]
  explanation: string
}

export type MorningSentence = {
  date: string
  isFallback: boolean
  sentence: string
  translation: string
  keywords: MorningKeyword[]
  quizzes: MorningQuiz[]
  completed: boolean
  streak: { current: number; todayDone: boolean }
}

// Study
export type StudyQuestion = {
  index: number
  wordId: string
  english: string
  korean: string
  choices?: string[]
}

export type StudySession = {
  sessionId: string
  source: string
  pack: { packId: string; name: string }
  mode: string
  direction: string
  status: string
  startedAt: string
  questions: StudyQuestion[]
  answers: StudyAnswer[]
}

export type StudyAnswer = {
  index: number
  answer: string
  correct: boolean
}

export type CompleteResult = {
  recordId: string
  correctCount: number
  wrongCount: number
  accuracy: number | null
  knownCount: number | null
  unknownCount: number | null
  xp: { base: number; bonus: number; total: number }
  packCompleteBonus: boolean
  streak: { current: number; best: number } | null
}

// Wrong notes
export type WrongNote = {
  wordId: string
  english: string
  korean: string
  wrongCount: number
  lastWrongAt: string
  packName: string
}

// Missions
export type Mission = {
  missionId: string
  period: 'DAILY' | 'WEEKLY'
  title: string
  progress: number
  target: number
  rewardXp: number
  status: 'IN_PROGRESS' | 'CLAIMABLE' | 'CLAIMED'
  expiresAt: string
}

export type MissionList = {
  daily: Mission[]
  weekly: Mission[]
}

// Stats
export type StreakStats = {
  current: number
  best: number
  todayDone: boolean
}

export type CalendarDay = {
  date: string
  studied: boolean
  xp: number
}

export type CalendarStats = {
  month: string
  days: CalendarDay[]
}

export type SummaryStats = {
  period: string
  studiedWordCount: number
  solvedCount: number
  correctCount: number
  accuracy: number | null
  series: { date: string; xp: number }[]
}

// Records
export type RecordSummary = {
  recordId: string
  packName: string
  mode: string
  correctCount: number
  wrongCount: number
  accuracy: number | null
  xp: number
  createdAt: string
}

export type RecordDetail = RecordSummary & {
  questions: {
    wordId: string
    english: string
    korean: string
    correct: boolean
    answer: string
  }[]
}

// Battle
export type BattleRoom = {
  inviteCode: string
  host: UserSummary
  settings: {
    packId: string
    packName: string
    questionType: string
    questionCount: number
    timeLimitSec: number
    maxParticipants: number
  }
  participants: UserSummary[]
  status: string
}

export type BattleResultEntry = {
  rank: number
  user: UserSummary
  score: number
  correctCount: number
  avgTimeSec: number
}

export type BattleResult = {
  battleId: string
  roomType: string
  finishedAt: string
  settings: Record<string, unknown>
  ranking: BattleResultEntry[]
  me: BattleResultEntry
  questions: {
    index: number
    english: string
    korean: string
    correctAnswer: string
    myAnswer: string
    correct: boolean
  }[]
}

// Friends
export type Friend = {
  user: UserSummary
  since: string
}

export type FriendRequest = {
  requestId: string
  user: UserSummary
  createdAt: string
}

// Badge
export type Badge = {
  badgeId: string
  type: string
  name: string
  description: string
  condition: string
  imageUrl: string
  earned: boolean
  earnedAt: string | null
}

// Notifications
export type Notification = {
  notificationId: string
  type: string
  title: string
  body: string
  data: Record<string, string> | null
  read: boolean
  createdAt: string
}

// Devices
export type DeviceSummary = {
  deviceId: string
  platform: string
  deviceName: string
  lastActiveAt: string
  current: boolean
}

// Notices / FAQ / Inquiry
export type NoticeListItem = {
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
  updatedAt: string
}

export type Faq = {
  faqId: string
  category: string
  question: string
  answer: string
  order: number
}

export type InquiryListItem = {
  inquiryId: string
  type: string
  title: string
  status: string
  createdAt: string
}

export type InquiryDetail = InquiryListItem & {
  content: string
  images: string[]
  answer: { content: string; answeredAt: string } | null
}

// XP History
export type XpHistoryItem = {
  xpHistoryId: string
  type: string
  amount: number
  description: string
  createdAt: string
}

// Challenge
export type ChallengeToday = {
  date: string
  questionCount: number
  timeLimitSec: number
  participated: boolean
  myResult: { score: number; correctCount: number; total: number } | null
}

// Realtime
export type RealtimeTicket = {
  url: string
  token: string
}

// Policy
export type PolicyDetail = {
  type: string
  version: string
  title: string
  effectiveAt: string
  content: string
  history: { version: string; effectiveAt: string }[]
}

// Agreements
export type Agreement = {
  type: string
  title: string
  required: boolean
  agreed: boolean
  agreedAt: string | null
}

// Achievement
export type Achievement = {
  achievementId: string
  name: string
  description: string
  iconUrl: string
  progress: number
  target: number
  completed: boolean
  completedAt: string | null
}
