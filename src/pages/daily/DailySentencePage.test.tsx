import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { getMornings, getTodayMorning, saveMorningWords } from '@/api/morning'
import DailySentencePage from '@/pages/daily/DailySentencePage'
import { morningFixture } from '@/pages/daily/dailyTestFixtures'

vi.mock('@/api/morning', () => ({
  getTodayMorning: vi.fn(),
  getMornings: vi.fn(),
  saveMorningWords: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(getTodayMorning).mockResolvedValue(morningFixture)
  vi.mocked(getMornings).mockResolvedValue({
    items: [
      {
        date: '2026-11-07',
        sentence: 'The best way to learn is to teach someone else.',
        completed: true,
      },
      { date: '2026-11-06', sentence: 'Mistakes are proof that you are trying.', completed: false },
    ],
    nextCursor: null,
  })
  vi.mocked(saveMorningWords).mockResolvedValue({ packId: 'pack-new', saved: 3, skipped: 0 })
})

const renderPage = async () => {
  render(
    <MemoryRouter>
      <DailySentencePage />
    </MemoryRouter>,
  )
  await screen.findByRole('region', { name: '오늘의 문장' })
}

test('오늘의 문장과 해석, 연속 일수를 보여준다', async () => {
  await renderPage()

  const card = screen.getByRole('region', { name: '오늘의 문장' })
  expect(within(card).getByText('11월 8일 일요일')).toBeInTheDocument()
  expect(within(card).getByText('6일 연속')).toBeInTheDocument()
  expect(card).toHaveTextContent('Small habits, repeated every day, quietly shape who we become.')
  expect(
    within(card).getByText(
      '매일 반복되는 작은 습관이 우리가 어떤 사람이 될지를 조용히 만들어 간다.',
    ),
  ).toBeInTheDocument()
})

test('핵심 어휘를 넘기면 다음 단어를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const section = screen.getByRole('region', { name: '핵심 어휘' })
  expect(within(section).getByText('habit')).toBeInTheDocument()
  expect(within(section).getByText('1 / 3')).toBeInTheDocument()

  await user.click(within(section).getByRole('button', { name: '다음' }))

  expect(within(section).getByText('repeat')).toBeInTheDocument()
  expect(within(section).getByText('반복하다')).toBeInTheDocument()
})

test('마지막 어휘에서는 퀴즈 풀기로 넘어간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const section = screen.getByRole('region', { name: '핵심 어휘' })
  await user.click(within(section).getByRole('button', { name: '다음' }))
  await user.click(within(section).getByRole('button', { name: '다음' }))

  expect(within(section).getByText('shape')).toBeInTheDocument()
  expect(within(section).getByRole('link', { name: /퀴즈 풀기/ })).toHaveAttribute(
    'href',
    '/today-sentence/quiz',
  )
})

test('퀴즈 안내와 지난 문장을 보여준다', async () => {
  await renderPage()

  const quiz = screen.getByRole('region', { name: '오늘의 퀴즈' })
  expect(within(quiz).getByText('빈칸 채우기 · 뜻 맞추기 · 질문형 3문제')).toBeInTheDocument()
  expect(within(quiz).getByRole('link', { name: '퀴즈 풀고 XP 받기' })).toBeInTheDocument()

  const past = screen.getByRole('region', { name: '지난 문장' })
  expect(await within(past).findByText('11.07')).toBeInTheDocument()
  expect(within(past).getAllByRole('listitem')).toHaveLength(2)
  expect(within(past).getByRole('img', { name: '퀴즈 완료' })).toBeInTheDocument()
})

test('핵심 어휘를 내 단어팩에 저장한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: /핵심 어휘 내 단어팩에 저장/ }))

  expect(saveMorningWords).toHaveBeenCalledWith('2026-11-08')
  expect(await screen.findByText('내 단어팩에 3개 저장했어요')).toBeInTheDocument()
})

test('문장을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(getTodayMorning).mockRejectedValue(new Error('boom'))
  render(
    <MemoryRouter>
      <DailySentencePage />
    </MemoryRouter>,
  )

  const retry = await screen.findByRole('button', { name: '다시 시도' })
  vi.mocked(getTodayMorning).mockResolvedValue(morningFixture)
  await user.click(retry)

  expect(await screen.findByRole('region', { name: '오늘의 문장' })).toBeInTheDocument()
})
