export type RoomPack = {
  id: string
  name: string
  owner: '기본 단어팩' | '내 단어팩'
  wordCount: number
}

export type RoomDirectionId = 'ko-en' | 'en-ko'
export type RoomQuestionCountId = '10' | '20' | '30'
export type RoomSecondsId = '5' | '10' | '15'

export const MIN_MEMBERS = 2
export const MAX_MEMBERS = 30
export const MIN_PACK_WORDS = 10

export const roomPacks: RoomPack[] = [
  { id: 'suneung-12', name: '수능 필수 영단어 Day 12', owner: '기본 단어팩', wordCount: 24 },
  { id: 'textbook-2-3', name: '교과서 2학년 3단원', owner: '기본 단어팩', wordCount: 32 },
  { id: 'it-english', name: 'IT 기술 영어', owner: '기본 단어팩', wordCount: 40 },
  { id: 'toeic-verbs', name: '토익 빈출 동사', owner: '기본 단어팩', wordCount: 50 },
  { id: 'midterm', name: '중간고사 대비', owner: '내 단어팩', wordCount: 18 },
  { id: 'today-words', name: '오늘 외운 단어', owner: '내 단어팩', wordCount: 6 },
]

export const selectableRoomPacks = roomPacks.filter((pack) => pack.wordCount >= MIN_PACK_WORDS)

export const packCaption = (pack: RoomPack) => `${pack.owner} · ${pack.wordCount}단어`

export const directionOptions = [
  { id: 'ko-en' as const, label: '뜻 보고 영어 고르기' },
  { id: 'en-ko' as const, label: '영어 보고 뜻 고르기' },
]

export const questionCountOptions = [
  { id: '10' as const, label: '10문항' },
  { id: '20' as const, label: '20문항' },
  { id: '30' as const, label: '30문항' },
]

export const secondsOptions = [
  { id: '5' as const, label: '5초' },
  { id: '10' as const, label: '10초' },
  { id: '15' as const, label: '15초' },
]

export const directionSummary: Record<RoomDirectionId, string> = {
  'ko-en': '영어 4지선다',
  'en-ko': '뜻 4지선다',
}

export const estimatedRoomMinutes = (questionCount: number, secondsPerQuestion: number) =>
  Math.max(1, Math.ceil((questionCount * secondsPerQuestion) / 60))
