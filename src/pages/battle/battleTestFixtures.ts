import type {
  BattleHistoryResponse,
  BattleResultDetail,
  BattleRoom,
  BattleUser,
} from '@/api/battles'
import type { Me, PackSummary } from '@/api/types'

export const meFixture: Me = {
  userId: 'me-1',
  name: '한국',
  studentNumber: '2215',
  grade: 2,
  classNo: 2,
  number: 15,
  role: 'STUDENT',
  isAdmin: false,
  avatarId: 'avatar-1',
  representativeBadgeId: null,
  rankingPublic: true,
  rankingOnboarded: true,
  level: { level: 12, tier: '실버', totalXp: 2340, currentLevelXp: 140, nextLevelXp: 240 },
  teacherClasses: [],
}

const user = (userId: string, name: string, tier: string | null = '골드'): BattleUser => ({
  userId,
  name,
  grade: 2,
  classNo: 2,
  avatarId: 'avatar-1',
  tier,
})

export const historyFixture: BattleHistoryResponse = {
  items: [
    {
      battleId: 'battle-1',
      finishedAt: '2026-11-07T04:00:00.000Z',
      packName: '수능 필수 영단어 Day 12',
      participantCount: 4,
      rank: 1,
      score: 1320,
      outcome: 'WIN',
    },
    {
      battleId: 'battle-2',
      finishedAt: '2026-11-03T04:00:00.000Z',
      packName: 'IT 기술 영어',
      participantCount: 5,
      rank: null,
      score: 410,
      outcome: 'LEFT',
    },
  ],
  nextCursor: null,
  summary: { total: 4, winRate: 0.33, avgAccuracy: 0.78 },
}

export const packsFixture: PackSummary[] = [
  {
    packId: 'pack-1',
    type: 'DEFAULT',
    name: '수능 필수 영단어 Day 12',
    description: null,
    categoryId: 'cat-1',
    wordCount: 24,
    progress: { studied: 12, total: 24 },
    lastStudiedAt: null,
    shared: false,
  },
  {
    packId: 'pack-2',
    type: 'MINE',
    name: '중간고사 대비',
    description: null,
    categoryId: null,
    wordCount: 18,
    progress: { studied: 0, total: 18 },
    lastStudiedAt: null,
    shared: false,
  },
]

export const roomFixture: BattleRoom = {
  roomId: 'room-1',
  inviteCode: 'K7Q2MX',
  inviteUrl: 'https://wordmate.app/battle/join/K7Q2MX',
  type: 'NORMAL',
  status: 'WAITING',
  hostUserId: 'me-1',
  classId: null,
  settings: {
    packId: 'pack-1',
    packName: '수능 필수 영단어 Day 12',
    questionType: 'KO_TO_EN_CHOICE',
    questionCount: 10,
    timeLimitSec: 10,
    maxParticipants: 8,
  },
  participants: [
    {
      user: user('me-1', '한국', '실버'),
      state: 'CONNECTED',
      isHost: true,
      joinedAt: '2026-11-08T00:00:00.000Z',
    },
    {
      user: user('friend-1', '안율'),
      state: 'CONNECTED',
      isHost: false,
      joinedAt: '2026-11-08T00:01:00.000Z',
    },
  ],
  duplicateQuestions: false,
  battleId: null,
  expiresAt: '2026-11-08T01:00:00.000Z',
}

export const resultFixture: BattleResultDetail = {
  battleId: 'battle-1',
  roomType: 'NORMAL',
  finishedAt: '2026-11-07T04:00:00.000Z',
  settings: roomFixture.settings,
  ranking: [
    {
      rank: 1,
      user: user('me-1', '한국', '실버'),
      score: 1320,
      correctCount: 9,
      totalTimeMs: 42000,
      outcome: 'WIN',
    },
    {
      rank: 2,
      user: user('friend-1', '옥물결'),
      score: 1210,
      correctCount: 8,
      totalTimeMs: 45000,
      outcome: 'LOSE',
    },
    {
      rank: 3,
      user: user('friend-2', '안율'),
      score: 1050,
      correctCount: 7,
      totalTimeMs: 48000,
      outcome: 'LOSE',
    },
  ],
  me: {
    rank: 1,
    score: 1320,
    outcome: 'WIN',
    xp: { earned: 30, blockedReason: null, todayTotal: 90 },
  },
  questions: [
    {
      index: 0,
      word: { wordId: 'word-1', english: 'anticipate', meanings: ['예상하다', '기대하다'] },
      choices: ['anticipate', 'adapt', 'assume', 'achieve'],
      answerIndex: 0,
      myChoiceIndex: 1,
      correct: false,
    },
    {
      index: 1,
      word: { wordId: 'word-2', english: 'accurate', meanings: ['정확한'] },
      choices: ['adequate', 'accurate', 'apparent', 'capable'],
      answerIndex: 1,
      myChoiceIndex: 1,
      correct: true,
    },
  ],
}
