import type { StudyQuestion, WordCard } from '@/api/study'
import type { StudyDirection } from '@/api/types'

export type StudyOutcome = {
  index: number
  question: StudyQuestion
  correct: boolean | null
  known: boolean | null
  userAnswer: string | null
  correctAnswer: WordCard | null
}

export const accuracyPercent = (correct: number, total: number) =>
  total > 0 ? Math.round((correct / total) * 100) : 0

export function resultHeadline(percent: number) {
  if (percent >= 90) return '아주 잘했어요!'
  if (percent >= 70) return '잘했어요!'
  return '조금만 더 하면 돼요'
}

export const outcomeCorrect = (outcome: StudyOutcome) => outcome.correct ?? outcome.known ?? false

const choiceAnswer = (question: StudyQuestion) =>
  question.choices !== null && question.answerIndex !== null
    ? (question.choices[question.answerIndex] ?? null)
    : null

const cardOf = (outcome: StudyOutcome) => outcome.correctAnswer ?? outcome.question.card

export function outcomeWord(outcome: StudyOutcome, direction: StudyDirection) {
  if (direction === 'EN_TO_KO') return outcome.question.prompt
  return cardOf(outcome)?.english ?? choiceAnswer(outcome.question) ?? ''
}

export function outcomeMeaning(outcome: StudyOutcome, direction: StudyDirection) {
  if (direction === 'KO_TO_EN') return outcome.question.prompt
  return cardOf(outcome)?.meanings.join(', ') ?? choiceAnswer(outcome.question) ?? ''
}

export function questionEnglish(question: StudyQuestion, direction: StudyDirection) {
  if (direction === 'EN_TO_KO') return question.prompt
  return question.card?.english ?? choiceAnswer(question) ?? ''
}

export function questionAnswerText(question: StudyQuestion, direction: StudyDirection) {
  if (question.card) {
    return direction === 'EN_TO_KO' ? question.card.meanings.join(', ') : question.card.english
  }
  return choiceAnswer(question) ?? ''
}

export const cardText = (card: WordCard, direction: StudyDirection) =>
  direction === 'EN_TO_KO' ? card.meanings.join(', ') : card.english

export const xpBlockedLabel: Record<string, string> = {
  DAILY_CAP: '오늘 받을 수 있는 XP를 모두 받았어요',
  REPEAT_LIMIT: '같은 단어팩을 여러 번 풀어 XP는 쌓이지 않았어요',
  FORFEIT: '중간에 그만둬서 XP가 쌓이지 않았어요',
  TOO_FAST: '너무 빨리 넘겨서 XP가 쌓이지 않았어요',
  NOT_COMPLETED: '학습을 끝내지 않아 XP가 쌓이지 않았어요',
}
