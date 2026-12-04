export type DailyWord = {
  id: string
  word: string
  meaning: string
  example: string
}

export type DailyQuizQuestion = {
  id: string
  badge: string
  prompt: string
  choices: string[]
  answer: string
  explanation: string
}

export type PastSentence = {
  id: string
  date: string
  sentence: string
  quizDone: boolean
}

export const dailySentence = {
  date: '11월 8일 토요일',
  streakDays: 6,
  sentence: 'Small habits, repeated every day, quietly shape who we become.',
  highlights: ['habits', 'repeated', 'shape'],
  translation: '매일 반복되는 작은 습관이 우리가 어떤 사람이 될지를 조용히 만들어 간다.',
}

export const DAILY_QUIZ_XP = 10

export const dailyWords: DailyWord[] = [
  {
    id: 'habit',
    word: 'habit',
    meaning: '습관',
    example: 'Reading before bed is a good habit.',
  },
  {
    id: 'repeat',
    word: 'repeat',
    meaning: '반복하다',
    example: 'She had to repeat the question twice.',
  },
  {
    id: 'shape',
    word: 'shape',
    meaning: '형성하다, 모양',
    example: 'Experiences shape our personality.',
  },
]

export const dailyQuiz: DailyQuizQuestion[] = [
  {
    id: 'blank',
    badge: '빈칸 채우기',
    prompt: 'Small ______, repeated every day, quietly shape who we become.',
    choices: ['habits', 'mistakes', 'dreams', 'words'],
    answer: 'habits',
    explanation: '매일 반복되는 작은 습관이 우리를 만든다는 뜻이에요.',
  },
  {
    id: 'meaning',
    badge: '뜻 맞추기',
    prompt: '문장에서 "shape"의 뜻으로 알맞은 것은?',
    choices: ['모양을 그리다', '형성하다', '자르다', '숨기다'],
    answer: '형성하다',
    explanation: '여기서 shape은 동사로 "형성하다, 만들어 가다"라는 뜻이에요.',
  },
  {
    id: 'question',
    badge: '질문형',
    prompt: '이 문장이 말하는 변화는 어떻게 일어나나요?',
    choices: [
      '작은 습관이 쌓이면서 조용히',
      '한 번의 큰 결심으로',
      '다른 사람의 평가로',
      '운에 따라 우연히',
    ],
    answer: '작은 습관이 쌓이면서 조용히',
    explanation: 'quietly shape이라는 표현에서 변화가 천천히 쌓인다는 점을 알 수 있어요.',
  },
]

export const pastSentences: PastSentence[] = [
  {
    id: '11-07',
    date: '11.07',
    sentence: 'The best way to learn is to teach someone else.',
    quizDone: true,
  },
  {
    id: '11-06',
    date: '11.06',
    sentence: 'Mistakes are proof that you are trying.',
    quizDone: true,
  },
  {
    id: '11-05',
    date: '11.05',
    sentence: 'Curiosity is the engine of achievement.',
    quizDone: false,
  },
  {
    id: '11-04',
    date: '11.04',
    sentence: 'Every expert was once a beginner.',
    quizDone: true,
  },
]

export function splitHighlights(sentence: string, highlights: string[]) {
  const pattern = new RegExp(`(${highlights.join('|')})`, 'g')

  return sentence.split(pattern).map((part, index) => ({
    id: `${index}-${part}`,
    text: part,
    highlighted: highlights.includes(part),
  }))
}
