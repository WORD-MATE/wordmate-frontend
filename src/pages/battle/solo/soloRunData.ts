import type { BattleQuestionCount, BattleQuestionType, BattleTimeLimitSec } from '@/api/battles'
import {
  apiQuestionCount,
  apiTimeLimit,
  type RoomQuestionCountId,
  type RoomSecondsId,
} from '@/pages/battle/createRoomData'

export type SoloMode = 'practice' | 'challenge'

export const isSoloMode = (value: string | undefined): value is SoloMode =>
  value === 'practice' || value === 'challenge'

export const soloModeTitle: Record<SoloMode, string> = {
  practice: '연습 모드',
  challenge: '오늘의 챌린지',
}

export type PracticeSearch = {
  packId: string
  questionType: BattleQuestionType
  questionCount: RoomQuestionCountId
  seconds: RoomSecondsId
}

export const soloRunSearch = (search: PracticeSearch) =>
  `?packId=${encodeURIComponent(search.packId)}&type=${search.questionType}&count=${search.questionCount}&sec=${search.seconds}`

export type PracticeStartBody = {
  packId: string
  questionType: BattleQuestionType
  questionCount: BattleQuestionCount
  timeLimitSec: BattleTimeLimitSec
}

const isQuestionType = (value: string | null): value is BattleQuestionType =>
  value === 'EN_TO_KO_CHOICE' || value === 'KO_TO_EN_CHOICE'

const isCountId = (value: string | null): value is RoomQuestionCountId =>
  value === '10' || value === '20' || value === '30'

const isSecondsId = (value: string | null): value is RoomSecondsId =>
  value === '5' || value === '10' || value === '15'

export function readPracticeSearch(params: URLSearchParams): PracticeStartBody | null {
  const packId = params.get('packId')
  const questionType = params.get('type')
  const count = params.get('count')
  const seconds = params.get('sec')

  if (!packId || !isQuestionType(questionType) || !isCountId(count) || !isSecondsId(seconds)) {
    return null
  }

  return {
    packId,
    questionType,
    questionCount: apiQuestionCount[count],
    timeLimitSec: apiTimeLimit[seconds],
  }
}

export const soloResultHeadline = (correctCount: number, total: number) =>
  correctCount === total ? '전부 맞혔어요' : `${total}문제 중 ${correctCount}문제를 맞혔어요`

export const challengeResultCaption = (score: number, correctCount: number, total: number) =>
  `${score.toLocaleString('ko-KR')}점 · ${correctCount}/${total} 정답`
