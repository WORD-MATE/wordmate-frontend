import type { StudyCompletion, StudyQuestion, StudySessionDetail } from '@/api/study'
import type { StudyDirection, StudyMode } from '@/api/types'

export const choiceQuestions: StudyQuestion[] = [
  {
    index: 0,
    wordId: 'w-1',
    prompt: 'abandon',
    derivatives: [],
    choices: ['버리다, 포기하다', '정확한', '성취하다', '적응하다'],
    answerIndex: 0,
    card: { english: 'abandon', meanings: ['버리다, 포기하다'] },
  },
  {
    index: 1,
    wordId: 'w-2',
    prompt: 'accurate',
    derivatives: [],
    choices: ['버리다, 포기하다', '정확한', '성취하다', '적응하다'],
    answerIndex: 1,
    card: { english: 'accurate', meanings: ['정확한'] },
  },
  {
    index: 2,
    wordId: 'w-3',
    prompt: 'achieve',
    derivatives: [],
    choices: ['버리다, 포기하다', '정확한', '성취하다', '적응하다'],
    answerIndex: 2,
    card: { english: 'achieve', meanings: ['성취하다'] },
  },
]

export const plainQuestions: StudyQuestion[] = choiceQuestions.map((question) => ({
  ...question,
  choices: null,
  answerIndex: null,
}))

export const typingQuestions: StudyQuestion[] = plainQuestions.map((question) => ({
  ...question,
  card: null,
}))

export const makeSession = (
  mode: StudyMode,
  questions: StudyQuestion[],
  direction: StudyDirection = 'EN_TO_KO',
): StudySessionDetail => ({
  sessionId: 'session-1',
  source: 'PACK',
  pack: { packId: 'pack-1', name: '수능 필수 영단어 Day 12' },
  mode,
  direction,
  status: 'IN_PROGRESS',
  startedAt: '2026-11-08T10:00:00.000Z',
  questions,
  answers: questions.map((question) => ({
    index: question.index,
    correct: null,
    known: null,
    userAnswer: null,
  })),
})

export const makeCompletion = (overrides: Partial<StudyCompletion> = {}): StudyCompletion => ({
  recordId: 'record-1',
  correctCount: 3,
  wrongCount: 0,
  accuracy: 100,
  knownCount: null,
  unknownCount: null,
  xp: { earned: 3, blockedReason: null, todayTotal: 3 },
  packCompleteBonus: false,
  streak: null,
  ...overrides,
})
