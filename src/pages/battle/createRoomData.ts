import type { BattleQuestionCount, BattleQuestionType, BattleTimeLimitSec } from '@/api/battles'
import { questionTypeSummary } from '@/pages/battle/battleData'

export type RoomQuestionCountId = '10' | '20' | '30'
export type RoomSecondsId = '5' | '10' | '15'

export const MIN_MEMBERS = 2
export const MAX_MEMBERS = 30

export const questionTypeOptions = [
  { id: 'KO_TO_EN_CHOICE' as const, label: '뜻 보고 영어 고르기' },
  { id: 'EN_TO_KO_CHOICE' as const, label: '영어 보고 뜻 고르기' },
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

export const apiQuestionCount: Record<RoomQuestionCountId, BattleQuestionCount> = {
  '10': 10,
  '20': 20,
  '30': 30,
}

export const apiTimeLimit: Record<RoomSecondsId, BattleTimeLimitSec> = {
  '5': 5,
  '10': 10,
  '15': 15,
}

export const roomSettingsSummary = (
  questionType: BattleQuestionType,
  questionCount: number,
  timeLimitSec: number,
) => ({
  direction: questionTypeSummary[questionType],
  questions: `${questionCount}문항 · 문항당 ${timeLimitSec}초`,
})

export const estimatedRoomMinutes = (questionCount: number, secondsPerQuestion: number) =>
  Math.max(1, Math.ceil((questionCount * secondsPerQuestion) / 60))
