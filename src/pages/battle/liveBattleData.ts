export type BattlePlayer = {
  id: string
  name: string
  score: number
  me?: boolean
}

export const BATTLE_QUESTION_COUNT = 10
export const BATTLE_SECONDS_PER_QUESTION = 10
export const BATTLE_POINTS_PER_CORRECT = 100

export const reactions = ['👍', '🔥', '👏', '😂', '😮', '😢']

export const initialPlayers: BattlePlayer[] = [
  { id: 'okmulgyeol', name: '옥물결', score: 0 },
  { id: 'hanguk', name: '한국', score: 0, me: true },
  { id: 'joseongmok', name: '조성목', score: 0 },
  { id: 'yangjiwoo', name: '양지우', score: 0 },
]

export function rankPlayers(players: BattlePlayer[]) {
  return [...players]
    .sort((a, b) => b.score - a.score)
    .map((player, index) => ({ ...player, rank: index + 1 }))
}

export const myRank = (players: BattlePlayer[]) =>
  rankPlayers(players).find((player) => player.me)?.rank ?? players.length
