import type { BattleResultDetail, BattleResultQuestion } from '@/api/battles'
import { formatScore } from '@/pages/battle/battleData'

export type BattleResultPlayer = {
  id: string
  name: string
  score: number
  correct: number
  me?: boolean
}

export type RankedResultPlayer = BattleResultPlayer & { rank: number }

export function rankedPlayers(
  detail: BattleResultDetail,
  myUserId: string | null,
): RankedResultPlayer[] {
  return detail.ranking
    .map((entry, order) => ({
      id: entry.user.userId,
      name: entry.user.name,
      score: entry.score,
      correct: entry.correctCount,
      me: myUserId !== null && entry.user.userId === myUserId,
      rank: entry.rank ?? order + 1,
    }))
    .sort((a, b) => a.rank - b.rank || b.score - a.score)
}

export const resultHeadline = (rank: number | null) => {
  if (rank === null) return '대결을 마쳤어요'
  return rank === 1 ? '1위! 축하해요' : `${rank}위로 마쳤어요`
}

export const wrongQuestions = (questions: BattleResultQuestion[]) =>
  questions.filter((question) => question.correct === false)

export const questionMeaning = (question: BattleResultQuestion) => question.word.meanings.join(', ')

export { formatScore }
