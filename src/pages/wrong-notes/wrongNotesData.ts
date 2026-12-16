import type { SegmentedOption } from '@/components/controls/SegmentedTabs'
import type {
  WrongNote as ApiWrongNote,
  WrongNoteQuestionType as ApiQuestionType,
  WrongNoteSource as ApiWrongNoteSource,
} from '@/api/wrongNotes'

export type QuizMode = 'ko-choice' | 'en-choice' | 'en-ko-typing' | 'ko-en-typing'
export type WrongNoteTab = 'review' | 'graduated'
export type WrongNoteSort = 'recent' | 'most'

export type WrongNote = {
  id: string
  word: string
  meaning: string
  mode: QuizMode
  wrongCount: number
  source: string
  occurredAt: string
  graduatedAt?: string
}

export const modeLabel: Record<QuizMode, string> = {
  'ko-choice': '한국어 4지선다',
  'en-choice': '영어 4지선다',
  'en-ko-typing': '영→한 직접 입력',
  'ko-en-typing': '한→영 직접 입력',
}

export const modeOrder: QuizMode[] = ['ko-choice', 'en-choice', 'en-ko-typing', 'ko-en-typing']

export const sortOptions: SegmentedOption<WrongNoteSort>[] = [
  { id: 'recent', label: '최근 틀린 순' },
  { id: 'most', label: '많이 틀린 순' },
]

export const apiQuestionType: Record<QuizMode, ApiQuestionType> = {
  'ko-choice': 'EN_TO_KO_CHOICE',
  'en-choice': 'KO_TO_EN_CHOICE',
  'en-ko-typing': 'EN_TO_KO_TYPING',
  'ko-en-typing': 'KO_TO_EN_TYPING',
}

const quizModeOf = (questionType: ApiQuestionType): QuizMode => {
  if (questionType === 'EN_TO_KO_CHOICE') return 'ko-choice'
  if (questionType === 'KO_TO_EN_CHOICE') return 'en-choice'
  if (questionType === 'EN_TO_KO_TYPING') return 'en-ko-typing'
  return 'ko-en-typing'
}

const sourceLabel: Record<ApiWrongNoteSource, string> = {
  STUDY: '학습',
  BATTLE: '대결',
  MORNING: '오늘의 문장',
}

export const toWrongNote = (note: ApiWrongNote): WrongNote => ({
  id: note.wrongNoteId,
  word: note.word.english,
  meaning: note.word.meanings.join(', '),
  mode: quizModeOf(note.questionType),
  wrongCount: note.wrongCount,
  source: sourceLabel[note.source],
  occurredAt: note.lastWrongAt.slice(0, 10),
})

export const toGraduatedNote = (note: ApiWrongNote): WrongNote => ({
  ...toWrongNote(note),
  graduatedAt: note.lastWrongAt.slice(0, 10),
})

export function countByMode(notes: WrongNote[]) {
  return modeOrder.map((mode) => ({
    mode,
    count: notes.filter((note) => note.mode === mode).length,
  }))
}

export function filterAndSort(notes: WrongNote[], mode: QuizMode | 'all', sort: WrongNoteSort) {
  const filtered = mode === 'all' ? notes : notes.filter((note) => note.mode === mode)

  return [...filtered].sort((a, b) =>
    sort === 'most' ? b.wrongCount - a.wrongCount : b.occurredAt.localeCompare(a.occurredAt),
  )
}

export const toIsoDate = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}`

export const shortDate = (isoDate: string) => isoDate.slice(5).replace('-', '.')
