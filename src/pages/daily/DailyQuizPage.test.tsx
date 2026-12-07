import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { completeMorningQuiz, getTodayMorning } from '@/api/morning'
import DailyQuizPage from '@/pages/daily/DailyQuizPage'
import { morningFixture } from '@/pages/daily/dailyTestFixtures'

vi.mock('@/api/morning', () => ({
  getTodayMorning: vi.fn(),
  completeMorningQuiz: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(getTodayMorning).mockResolvedValue(morningFixture)
  vi.mocked(completeMorningQuiz).mockResolvedValue({
    correctCount: 3,
    total: 3,
    results: [
      { index: 0, correct: true },
      { index: 1, correct: true },
      { index: 2, correct: true },
    ],
    xp: { earned: 10, blockedReason: null, todayTotal: 10 },
    alreadyCompletedToday: false,
    streak: { current: 7, increased: true },
  })
})

const renderPage = async () => {
  render(
    <MemoryRouter>
      <DailyQuizPage />
    </MemoryRouter>,
  )
  await screen.findByText('빈칸 채우기')
}

const choices = () => screen.getAllByRole('button', { name: /^\d/ })

test('첫 문항과 진행률을 보여준다', async () => {
  await renderPage()

  expect(screen.getByText('1/3')).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      name: 'Small ______, repeated every day, quietly shape who we become.',
    }),
  ).toBeInTheDocument()
  expect(choices()).toHaveLength(4)
})

test('정답을 고르면 해설과 다음 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(choices()[0])

  expect(screen.getByText('정답이에요')).toBeInTheDocument()
  expect(
    screen.getByText('매일 반복되는 작은 습관이 우리를 만든다는 뜻이에요.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument()
})

test('오답을 고르면 오답 안내를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(choices()[1])

  expect(screen.getByText('오답이에요')).toBeInTheDocument()
})

test('다음을 누르면 두 번째 문항으로 넘어간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(choices()[0])
  await user.click(screen.getByRole('button', { name: '다음' }))

  expect(screen.getByText('2/3')).toBeInTheDocument()
  expect(screen.getByText('뜻 맞추기')).toBeInTheDocument()
})

test('세 문항을 다 풀면 서버에 답안을 보내고 결과를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(choices()[0])
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(choices()[1])
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(choices()[0])
  await user.click(screen.getByRole('button', { name: '결과 보기' }))

  expect(completeMorningQuiz).toHaveBeenCalledWith('2026-11-08', [
    { index: 0, answer: 'habits' },
    { index: 1, answer: '형성하다' },
    { index: 2, answer: '작은 습관이 쌓이면서 조용히' },
  ])

  const result = await screen.findByRole('region', { name: '퀴즈 결과' })
  expect(result).toHaveTextContent('3문제 중 3문제를 맞혔어요')
  expect(result).toHaveTextContent('+10 XP')
  expect(result).toHaveTextContent('7일 연속 참여 중이에요')
  expect(within(result).getByRole('link', { name: '홈으로' })).toHaveAttribute('href', '/')
})

test('결과를 저장하지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(completeMorningQuiz).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.click(choices()[0])
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(choices()[1])
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(choices()[0])
  await user.click(screen.getByRole('button', { name: '결과 보기' }))

  expect(
    await screen.findByText('결과를 저장하지 못했어요. 다시 시도해주세요.'),
  ).toBeInTheDocument()
})

test('퀴즈가 없으면 안내를 보여준다', async () => {
  vi.mocked(getTodayMorning).mockResolvedValue({ ...morningFixture, quizzes: [] })
  render(
    <MemoryRouter>
      <DailyQuizPage />
    </MemoryRouter>,
  )

  expect(
    await screen.findByRole('heading', { name: '풀 수 있는 퀴즈가 없어요' }),
  ).toBeInTheDocument()
})

test('선택지가 없는 문항은 직접 적어서 답한다', async () => {
  const user = userEvent.setup()
  vi.mocked(getTodayMorning).mockResolvedValue({
    ...morningFixture,
    quizzes: [
      {
        index: 0,
        type: 'QUESTION',
        question: '문장에서 반복되는 것은 무엇인가요?',
        choices: null,
        answers: ['작은 습관'],
        explanation: '작은 습관이 매일 반복돼요.',
      },
    ],
  })
  vi.mocked(completeMorningQuiz).mockResolvedValue({
    correctCount: 1,
    total: 1,
    results: [{ index: 0, correct: true }],
    xp: { earned: 5, blockedReason: null, todayTotal: 5 },
    alreadyCompletedToday: false,
    streak: null,
  })

  render(
    <MemoryRouter>
      <DailyQuizPage />
    </MemoryRouter>,
  )

  const field = await screen.findByLabelText('답을 적어주세요')
  await user.type(field, '작은 습관')
  await user.click(screen.getByRole('button', { name: '확인' }))

  expect(screen.getByText('정답이에요')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '결과 보기' }))

  expect(completeMorningQuiz).toHaveBeenCalledWith('2026-11-08', [
    { index: 0, answer: '작은 습관' },
  ])
  expect(await screen.findByRole('region', { name: '퀴즈 결과' })).toBeInTheDocument()
})

test('선택지가 없는 문항에서 틀리면 정답을 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(getTodayMorning).mockResolvedValue({
    ...morningFixture,
    quizzes: [
      {
        index: 0,
        type: 'QUESTION',
        question: '문장에서 반복되는 것은 무엇인가요?',
        choices: null,
        answers: ['작은 습관'],
        explanation: null,
      },
    ],
  })

  render(
    <MemoryRouter>
      <DailyQuizPage />
    </MemoryRouter>,
  )

  await user.type(await screen.findByLabelText('답을 적어주세요'), '큰 결심')
  await user.click(screen.getByRole('button', { name: '확인' }))

  expect(screen.getByText('오답이에요')).toBeInTheDocument()
  expect(screen.getByText('작은 습관')).toBeInTheDocument()
})
