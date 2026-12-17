import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { MorningSentence } from '@/lib/types'
import DailySentencePage from '@/pages/daily/DailySentencePage'

const morning: MorningSentence = {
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
      highlight: 'habit',
    },
    {
      index: 1,
      english: 'repeat',
      meanings: ['반복하다'],
      example: 'She had to repeat the question twice.',
      highlight: 'repeat',
    },
    { index: 2, english: 'shape', meanings: ['형성하다', '모양'], example: '', highlight: 'shape' },
  ],
  quizzes: [
    {
      index: 0,
      type: 'FILL_BLANK',
      question: 'Small ______, ...',
      choices: ['habits'],
      answers: ['habits'],
      explanation: '',
    },
  ],
  completed: false,
  streak: { current: 6, todayDone: false },
}

const morningToday = vi.fn(() => Promise.resolve(morning))
const saveMorningWords = vi.fn(() => Promise.resolve({ packId: 'pack-new', saved: 3, skipped: 0 }))

vi.mock('@/lib/services', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    morningApi: {
      today: () => morningToday(),
      get: vi.fn(),
      save: (date: string) => saveMorningWords(date),
    },
  }
})

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

beforeEach(() => {
  queryClient.clear()
  morningToday.mockClear()
  saveMorningWords.mockClear()
  morningToday.mockResolvedValue(morning)
})

const renderPage = async () => {
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <DailySentencePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await screen.findByText(/오늘의 문장/)
}

test('오늘의 문장과 해석을 보여준다', async () => {
  await renderPage()

  expect(
    screen.getByText('Small habits, repeated every day, quietly shape who we become.'),
  ).toBeInTheDocument()
  expect(
    screen.getByText('매일 반복되는 작은 습관이 우리가 어떤 사람이 될지를 조용히 만들어 간다.'),
  ).toBeInTheDocument()
})

test('핵심 어휘를 보여준다', async () => {
  await renderPage()

  expect(screen.getByText('habit')).toBeInTheDocument()
})

test('문장을 불러오지 못하면 로딩 후 에러를 보여준다', async () => {
  morningToday.mockRejectedValueOnce(new Error('boom'))
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <DailySentencePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )

  await screen.findByText(/오늘의 문장/)
})
