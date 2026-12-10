import { request } from '@/lib/api'
import type { CursorParams, XpResult } from '@/api/types'

export type BattleOutcome = 'WIN' | 'DRAW' | 'LOSE' | 'LEFT' | 'WIN_BY_FORFEIT'

export type BattleRoomType = 'NORMAL' | 'CLASS' | 'QUICK_MATCH'

export type BattleRoomStatus = 'WAITING' | 'COUNTDOWN' | 'IN_PROGRESS' | 'FINISHED' | 'EXPIRED'

export type BattleQuestionType = 'EN_TO_KO_CHOICE' | 'KO_TO_EN_CHOICE'

export type BattleQuestionCount = 10 | 20 | 30

export type BattleTimeLimitSec = 5 | 10 | 15

export type BattleUser = {
  userId: string
  name: string
  grade: number | null
  classNo: number | null
  avatarId: string
  tier: string | null
}

export type BattleSettings = {
  packId: string
  packName: string
  questionType: BattleQuestionType
  questionCount: number
  timeLimitSec: number
  maxParticipants: number
}

export type BattleParticipant = {
  user: BattleUser
  state: 'CONNECTED' | 'DISCONNECTED' | 'LEFT' | 'KICKED'
  isHost: boolean
  joinedAt: string
}

export type BattleRoom = {
  roomId: string
  inviteCode: string
  inviteUrl: string
  type: BattleRoomType
  status: BattleRoomStatus
  hostUserId: string | null
  classId: string | null
  settings: BattleSettings
  participants: BattleParticipant[]
  duplicateQuestions: boolean
  battleId: string | null
  expiresAt: string
}

export type BattleHistoryItem = {
  battleId: string
  finishedAt: string
  packName: string
  participantCount: number
  rank: number | null
  score: number
  outcome: BattleOutcome
}

export type BattleHistorySummary = {
  total: number
  winRate: number | null
  avgAccuracy: number | null
}

export type BattleHistoryResponse = {
  items: BattleHistoryItem[]
  nextCursor: string | null
  summary: BattleHistorySummary
}

export type BattleRankingEntry = {
  rank: number | null
  user: BattleUser
  score: number
  correctCount: number
  totalTimeMs: number
  outcome: BattleOutcome
}

export type BattleResultQuestion = {
  index: number
  word: { wordId: string; english: string; meanings: string[] }
  choices: string[]
  answerIndex: number
  myChoiceIndex: number | null
  correct: boolean | null
}

export type BattleResultDetail = {
  battleId: string
  roomType: BattleRoomType
  finishedAt: string
  settings: BattleSettings
  ranking: BattleRankingEntry[]
  me: { rank: number | null; score: number; outcome: BattleOutcome; xp: XpResult } | null
  questions: BattleResultQuestion[]
}

export type MatchmakingTicket = {
  queuedAt: string
  timeoutAt: string
}

export type CreateRoomBody = {
  packId: string
  questionType: BattleQuestionType
  questionCount: BattleQuestionCount
  timeLimitSec: BattleTimeLimitSec
  maxParticipants: number
}

export type SoloQuestion = {
  index: number
  prompt: string
  choices: string[]
}

export type PracticeQuestion = SoloQuestion & { answerIndex: number }

export type PracticeSession = {
  practiceId: string
  questions: PracticeQuestion[]
}

export type SoloAnswer = {
  index: number
  choiceIndex: number | null
  elapsedMs: number
}

export type PracticeResult = {
  score: number
  correctCount: number
  total: number
}

export type TodayChallenge = {
  date: string
  questionCount: number
  timeLimitSec: number
  participated: boolean
  myResult: { score: number; correctCount: number; xp: number } | null
}

export type ChallengeAttempt = {
  attemptId: string
  questions: SoloQuestion[]
}

export type ChallengeResult = {
  score: number
  correctCount: number
  total: number
  results: { index: number; correct: boolean; answerIndex: number }[]
  xp: XpResult
}

export const getBattleHistory = (params?: CursorParams) =>
  request<BattleHistoryResponse>({ method: 'GET', url: '/battles/history', params })

export const getBattleResult = (battleId: string) =>
  request<BattleResultDetail>({ method: 'GET', url: `/battles/${battleId}/result` })

export const rematchBattle = (battleId: string) =>
  request<BattleRoom>({ method: 'POST', url: `/battles/${battleId}/rematch` })

export const enterMatchmaking = () =>
  request<MatchmakingTicket>({ method: 'POST', url: '/battles/matchmaking' })

export const leaveMatchmaking = () =>
  request<void>({ method: 'DELETE', url: '/battles/matchmaking' })

export const createBattleRoom = (body: CreateRoomBody) =>
  request<BattleRoom>({ method: 'POST', url: '/battles/rooms', data: body })

export const getBattleRoom = (inviteCode: string) =>
  request<BattleRoom>({ method: 'GET', url: `/battles/rooms/${inviteCode}` })

export const joinBattleRoom = (inviteCode: string) =>
  request<BattleRoom>({ method: 'POST', url: `/battles/rooms/${inviteCode}/join` })

export const startPractice = (body: {
  packId: string
  questionType: BattleQuestionType
  questionCount: BattleQuestionCount
  timeLimitSec: BattleTimeLimitSec
}) => request<PracticeSession>({ method: 'POST', url: '/practice/sessions', data: body })

export const completePractice = (practiceId: string, answers: SoloAnswer[]) =>
  request<PracticeResult>({
    method: 'POST',
    url: `/practice/sessions/${practiceId}/complete`,
    data: { answers },
  })

export const getTodayChallenge = () =>
  request<TodayChallenge>({ method: 'GET', url: '/challenges/today' })

export const startTodayChallenge = () =>
  request<ChallengeAttempt>({ method: 'POST', url: '/challenges/today/attempt' })

export const completeTodayChallenge = (attemptId: string, answers: SoloAnswer[]) =>
  request<ChallengeResult>({
    method: 'POST',
    url: `/challenges/today/attempt/${attemptId}/complete`,
    data: { answers },
  })
