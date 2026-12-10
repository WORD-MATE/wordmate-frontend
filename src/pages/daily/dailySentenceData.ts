import type { MorningKeyword, MorningQuiz, MorningQuizType } from '@/api/morning'

export const quizBadge: Record<MorningQuizType, string> = {
  FILL_BLANK: '빈칸 채우기',
  MEANING: '뜻 맞추기',
  QUESTION: '질문형',
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export function sentenceDateLabel(date: string) {
  const target = new Date(`${date}T00:00:00`)
  if (Number.isNaN(target.getTime())) return date

  return `${target.getMonth() + 1}월 ${target.getDate()}일 ${WEEKDAYS[target.getDay()]}요일`
}

export function pastDateLabel(date: string) {
  const parts = date.split('-')
  return parts.length === 3 ? `${parts[1]}.${parts[2]}` : date
}

export type SentencePart = {
  id: string
  text: string
  highlighted: boolean
}

export function splitHighlights(sentence: string, keywords: MorningKeyword[]): SentencePart[] {
  const ranges = keywords
    .map((keyword) => keyword.highlight)
    .filter((range): range is { start: number; end: number } => range !== null)
    .filter((range) => range.start >= 0 && range.end > range.start && range.end <= sentence.length)
    .sort((a, b) => a.start - b.start)

  const parts: SentencePart[] = []
  let cursor = 0

  for (const range of ranges) {
    if (range.start < cursor) continue
    if (range.start > cursor) {
      parts.push({
        id: `plain-${cursor}`,
        text: sentence.slice(cursor, range.start),
        highlighted: false,
      })
    }
    parts.push({
      id: `mark-${range.start}`,
      text: sentence.slice(range.start, range.end),
      highlighted: true,
    })
    cursor = range.end
  }

  if (cursor < sentence.length) {
    parts.push({ id: `plain-${cursor}`, text: sentence.slice(cursor), highlighted: false })
  }

  return parts
}

export const keywordMeaning = (keyword: MorningKeyword) => keyword.meanings.join(', ')

export const quizTypesLabel = (quizzes: MorningQuiz[]) =>
  [...new Set(quizzes.map((quiz) => quizBadge[quiz.type]))].join(' · ')

const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[.,·\s]/g, '')
    .trim()

export const isQuizAnswerCorrect = (quiz: MorningQuiz, answer: string) =>
  quiz.answers.some((accepted) => normalize(accepted) === normalize(answer))

export const quizAnswerIndex = (quiz: MorningQuiz) => {
  if (quiz.choices === null) return null
  const found = quiz.choices.findIndex((choice) => isQuizAnswerCorrect(quiz, choice))
  return found === -1 ? null : found
}
