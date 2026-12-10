import type { MemoryStatus } from '@/api/types'
import type { PackWord } from '@/api/words'

export type WordStatus = 'new' | 'learning' | 'memorized'

export type VocabularyWord = {
  id: string
  word: string
  meaning: string
  example: string
  status: WordStatus
  favorite: boolean
}

export const statusDotClass: Record<WordStatus, string> = {
  new: 'bg-border-input',
  learning: 'bg-learning',
  memorized: 'bg-brand',
}

export const statusLabel: Record<WordStatus, string> = {
  new: '새 단어',
  learning: '학습 중',
  memorized: '암기 완료',
}

const statusByMemoryStatus: Record<MemoryStatus, WordStatus> = {
  NEW: 'new',
  LEARNING: 'learning',
  MEMORIZED: 'memorized',
}

export const wordStatusOf = (memoryStatus: MemoryStatus | null): WordStatus =>
  memoryStatus === null ? 'new' : statusByMemoryStatus[memoryStatus]

export const toVocabularyWord = (word: PackWord): VocabularyWord => ({
  id: word.wordId,
  word: word.english,
  meaning: word.meanings.join(', '),
  example: word.example ?? '',
  status: wordStatusOf(word.memoryStatus),
  favorite: word.favorite,
})
