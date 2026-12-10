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

export type BattleQuestion = {
  prompt: string
  choices: string[]
  answerIndex: number
}

export const battleQuestions: BattleQuestion[] = [
  {
    prompt: '버리다, 포기하다',
    choices: ['abandon', 'adapt', 'assume', 'achieve'],
    answerIndex: 0,
  },
  { prompt: '정확한', choices: ['adequate', 'accurate', 'apparent', 'capable'], answerIndex: 1 },
  {
    prompt: '성취하다, 이루다',
    choices: ['analyze', 'attempt', 'achieve', 'declare'],
    answerIndex: 2,
  },
  {
    prompt: '적응하다',
    choices: ['contribute', 'convince', 'comprehend', 'adapt'],
    answerIndex: 3,
  },
  { prompt: '분석하다', choices: ['analyze', 'anticipate', 'assume', 'derive'], answerIndex: 0 },
  {
    prompt: '예상하다, 기대하다',
    choices: ['constant', 'anticipate', 'definite', 'distinguish'],
    answerIndex: 1,
  },
  {
    prompt: '명백한',
    choices: ['consequence', 'considerable', 'apparent', 'contrast'],
    answerIndex: 2,
  },
  {
    prompt: '가정하다',
    choices: ['demonstrate', 'convince', 'conclude', 'assume'],
    answerIndex: 3,
  },
  { prompt: '시도하다', choices: ['attempt', 'attribute', 'benefit', 'commit'], answerIndex: 0 },
  {
    prompt: '이해하다',
    choices: ['circumstance', 'comprehend', 'complex', 'concept'],
    answerIndex: 1,
  },
]
