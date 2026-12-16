import type { BattleHistoryItem, BattleQuestionType } from '@/api/battles'

export const JOIN_CODE_LENGTH = 6

export const normalizeJoinCode = (value: string) =>
  value
    .toUpperCase()
    .replace(/[^0-9A-Z]/g, '')
    .slice(0, JOIN_CODE_LENGTH)

export const isJoinCodeComplete = (code: string) => code.length === JOIN_CODE_LENGTH

export const isRetired = (item: BattleHistoryItem) => item.outcome === 'LEFT'

export const rankLabel = (item: BattleHistoryItem) => {
  if (isRetired(item)) return '이탈'
  return item.rank === null ? '-' : `${item.rank}위`
}

export const historyCaption = (item: BattleHistoryItem) => {
  const finished = new Date(item.finishedAt)
  if (Number.isNaN(finished.getTime())) return `${item.participantCount}명 중`

  const month = `${finished.getMonth() + 1}`.padStart(2, '0')
  const day = `${finished.getDate()}`.padStart(2, '0')
  return `${month}.${day} · ${item.participantCount}명 중`
}

export const ratioPercent = (value: number | null) =>
  value === null ? null : Math.round(value * 100)

export const percentText = (value: number | null) => {
  const percent = ratioPercent(value)
  return percent === null ? '-' : `${percent}`
}

export const questionTypeSummary: Record<BattleQuestionType, string> = {
  EN_TO_KO_CHOICE: '뜻 4지선다',
  KO_TO_EN_CHOICE: '영어 4지선다',
}

export const questionTypePrompt: Record<BattleQuestionType, string> = {
  EN_TO_KO_CHOICE: '알맞은 뜻을 고르세요',
  KO_TO_EN_CHOICE: '알맞은 영어를 고르세요',
}

export const formatScore = (score: number) => score.toLocaleString('ko-KR')
