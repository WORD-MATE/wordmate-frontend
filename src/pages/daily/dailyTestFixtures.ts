import type { Morning } from '@/api/morning'

export const morningFixture: Morning = {
  date: '2026-11-08',
  isFallback: false,
  sentence: 'Small habits, repeated every day, quietly shape who we become.',
  translation: '매일 반복되는 작은 습관이 우리가 어떤 사람이 될지를 조용히 만들어 간다.',
  keywords: [
    {
      index: 0,
      english: 'habit',
      meanings: ['습관'],
      example: 'Reading before bed is a good habit.',
      highlight: { start: 6, end: 12 },
    },
    {
      index: 1,
      english: 'repeat',
      meanings: ['반복하다'],
      example: 'She had to repeat the question twice.',
      highlight: { start: 14, end: 22 },
    },
    {
      index: 2,
      english: 'shape',
      meanings: ['형성하다', '모양'],
      example: null,
      highlight: { start: 42, end: 47 },
    },
  ],
  quizzes: [
    {
      index: 0,
      type: 'FILL_BLANK',
      question: 'Small ______, repeated every day, quietly shape who we become.',
      choices: ['habits', 'mistakes', 'dreams', 'words'],
      answers: ['habits'],
      explanation: '매일 반복되는 작은 습관이 우리를 만든다는 뜻이에요.',
    },
    {
      index: 1,
      type: 'MEANING',
      question: '문장에서 "shape"의 뜻으로 알맞은 것은?',
      choices: ['모양을 그리다', '형성하다', '자르다', '숨기다'],
      answers: ['형성하다'],
      explanation: '여기서 shape은 동사로 "형성하다"라는 뜻이에요.',
    },
    {
      index: 2,
      type: 'QUESTION',
      question: '이 문장이 말하는 변화는 어떻게 일어나나요?',
      choices: [
        '작은 습관이 쌓이면서 조용히',
        '한 번의 큰 결심으로',
        '다른 사람의 평가로',
        '운에 따라 우연히',
      ],
      answers: ['작은 습관이 쌓이면서 조용히'],
      explanation: 'quietly shape이라는 표현에서 변화가 천천히 쌓인다는 점을 알 수 있어요.',
    },
  ],
  completed: false,
  streak: { current: 6 },
}
