import type { SegmentedOption } from '@/components/controls/SegmentedTabs'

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

export const initialWrongNotes: WrongNote[] = [
  {
    id: 'anticipate',
    word: 'anticipate',
    meaning: '예상하다, 기대하다',
    mode: 'en-choice',
    wrongCount: 3,
    source: '학습',
    occurredAt: '2026-11-08',
  },
  {
    id: 'apparent',
    word: 'apparent',
    meaning: '명백한, 겉보기의',
    mode: 'ko-choice',
    wrongCount: 2,
    source: '대결',
    occurredAt: '2026-11-08',
  },
  {
    id: 'distinguish',
    word: 'distinguish',
    meaning: '구별하다',
    mode: 'ko-en-typing',
    wrongCount: 4,
    source: '학습',
    occurredAt: '2026-11-07',
  },
  {
    id: 'adequate',
    word: 'adequate',
    meaning: '충분한, 적절한',
    mode: 'en-ko-typing',
    wrongCount: 1,
    source: '학습',
    occurredAt: '2026-11-06',
  },
  {
    id: 'emerge',
    word: 'emerge',
    meaning: '나타나다, 드러나다',
    mode: 'ko-choice',
    wrongCount: 1,
    source: '대결',
    occurredAt: '2026-11-05',
  },
  {
    id: 'consistent',
    word: 'consistent',
    meaning: '일관된, 한결같은',
    mode: 'en-choice',
    wrongCount: 2,
    source: '학습',
    occurredAt: '2026-11-04',
  },
  {
    id: 'assume',
    word: 'assume',
    meaning: '가정하다, 떠맡다',
    mode: 'ko-choice',
    wrongCount: 1,
    source: '오늘의 문장',
    occurredAt: '2026-11-03',
  },
]

export const initialGraduatedNotes: WrongNote[] = [
  {
    id: 'achieve',
    word: 'achieve',
    meaning: '성취하다, 이루다',
    mode: 'ko-choice',
    wrongCount: 2,
    source: '학습',
    occurredAt: '2026-11-02',
    graduatedAt: '2026-11-06',
  },
  {
    id: 'capable',
    word: 'capable',
    meaning: '~할 수 있는, 유능한',
    mode: 'ko-en-typing',
    wrongCount: 3,
    source: '학습',
    occurredAt: '2026-10-29',
    graduatedAt: '2026-11-02',
  },
]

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
