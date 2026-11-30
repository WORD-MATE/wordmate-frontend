export type BattleResultPlayer = {
  id: string
  name: string
  score: number
  correct: number
  me?: boolean
}

export type WrongWord = {
  id: string
  word: string
  meaning: string
  example: string
}

export type BattleResult = {
  players: BattleResultPlayer[]
  wrongWords: WrongWord[]
  questionCount: number
  earnedXp: number
}

export const battleResult: BattleResult = {
  questionCount: 10,
  earnedXp: 30,
  players: [
    { id: 'hanguk', name: '한국', score: 1320, correct: 9, me: true },
    { id: 'okmulgyeol', name: '옥물결', score: 1210, correct: 8 },
    { id: 'anyul', name: '안율', score: 1050, correct: 7 },
    { id: 'yangjiwoo', name: '양지우', score: 890, correct: 6 },
  ],
  wrongWords: [
    {
      id: 'anticipate',
      word: 'anticipate',
      meaning: '예상하다, 기대하다',
      example: 'We anticipate a large crowd tonight.',
    },
  ],
}

export type MyBattleScore = {
  score: number
  correct: number
}

export function readMyScore(state: unknown): MyBattleScore | null {
  if (!state || typeof state !== 'object') return null

  const { score, correct } = state as Partial<MyBattleScore>
  if (typeof score !== 'number' || typeof correct !== 'number') return null

  return { score, correct }
}

export function withMyScore(result: BattleResult, mine: MyBattleScore | null): BattleResult {
  if (!mine) return result

  return {
    ...result,
    players: result.players.map((player) =>
      player.me ? { ...player, score: mine.score, correct: mine.correct } : player,
    ),
  }
}

export function rankResultPlayers(players: BattleResultPlayer[]) {
  return [...players]
    .sort((a, b) => b.score - a.score)
    .map((player, index) => ({ ...player, rank: index + 1 }))
}

export const myResultRank = (players: BattleResultPlayer[]) =>
  rankResultPlayers(players).find((player) => player.me)?.rank ?? players.length

export const resultHeadline = (rank: number) =>
  rank === 1 ? '1위! 축하해요' : `${rank}위로 마쳤어요`

export const formatScore = (score: number) => score.toLocaleString('ko-KR')
