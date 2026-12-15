import type { QuestionCount } from '@/api/study'
import type { StudyDirection, StudyMode } from '@/api/types'

export type LearningModeId = 'flashcards' | 'multiple-choice' | 'typing'
export type QuestionCountId = '10' | '20' | '30' | 'all'

export type LearningMode = {
  id: LearningModeId
  title: string
  description: string
  footnote: string
  xpPerCorrect: number
}

export const learningModes: LearningMode[] = [
  {
    id: 'flashcards',
    title: '플래시카드',
    description: '뒤집어 보며 알아요·몰라요로 나눠요',
    footnote: 'XP 없음 · 훑어보기용',
    xpPerCorrect: 0,
  },
  {
    id: 'multiple-choice',
    title: '4지선다',
    description: '보기 4개 중에서 정답을 골라요',
    footnote: '정답당 +1 XP',
    xpPerCorrect: 1,
  },
  {
    id: 'typing',
    title: '직접 입력',
    description: '정답을 직접 써서 맞혀요',
    footnote: '정답당 +2 XP',
    xpPerCorrect: 2,
  },
]

export const studyModeOf: Record<LearningModeId, StudyMode> = {
  flashcards: 'FLASHCARD',
  'multiple-choice': 'CHOICE',
  typing: 'TYPING',
}

export const learningModeOf: Record<StudyMode, LearningModeId> = {
  FLASHCARD: 'flashcards',
  CHOICE: 'multiple-choice',
  TYPING: 'typing',
}

export const modeLabel: Record<StudyMode, string> = {
  FLASHCARD: '플래시카드',
  CHOICE: '4지선다',
  TYPING: '직접 입력',
}

export const directionLabel: Record<StudyDirection, string> = {
  EN_TO_KO: '영어 → 한국어',
  KO_TO_EN: '한국어 → 영어',
}

export const directionOptions = [
  { id: 'EN_TO_KO' as const, label: '영어 보고 뜻 맞히기' },
  { id: 'KO_TO_EN' as const, label: '뜻 보고 영어 맞히기' },
]

export const countOptionIds = ['10', '20', '30'] as const

const SECONDS_PER_QUESTION = 6

export const resolveQuestionCount = (count: QuestionCountId, total: number) =>
  count === 'all' ? total : Math.min(Number(count), total)

export const apiQuestionCount = (count: QuestionCountId): QuestionCount | null =>
  count === 'all' ? null : (Number(count) as QuestionCount)

export const estimatedMinutes = (questionCount: number) =>
  Math.max(1, Math.ceil((questionCount * SECONDS_PER_QUESTION) / 60))

export const xpPerCorrect = (mode: LearningModeId) =>
  learningModes.find((item) => item.id === mode)?.xpPerCorrect ?? 0

export const choicePromptTitle = (direction: StudyDirection) =>
  direction === 'EN_TO_KO' ? '알맞은 뜻을 고르세요' : '알맞은 영어 단어를 고르세요'

export const typingPromptTitle = (direction: StudyDirection) =>
  direction === 'EN_TO_KO' ? '뜻을 써 보세요' : '영어 단어를 써 보세요'

export const typingPlaceholder = (direction: StudyDirection) =>
  direction === 'EN_TO_KO' ? '뜻을 입력하세요' : '영어 단어를 입력하세요'
