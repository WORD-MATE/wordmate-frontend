import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import DailySentencePage from '@/pages/daily/DailySentencePage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <DailySentencePage />
    </MemoryRouter>,
  )

test('오늘의 문장과 해석을 보여준다', () => {
  renderPage()

  const card = screen.getByRole('region', { name: '오늘의 문장' })
  expect(within(card).getByText('11월 8일 토요일')).toBeInTheDocument()
  expect(within(card).getByText('6일 연속')).toBeInTheDocument()
  expect(card).toHaveTextContent('Small habits, repeated every day, quietly shape who we become.')
  expect(
    within(card).getByText(
      '매일 반복되는 작은 습관이 우리가 어떤 사람이 될지를 조용히 만들어 간다.',
    ),
  ).toBeInTheDocument()
  expect(within(card).getByRole('button', { name: '문장 듣기' })).toBeInTheDocument()
})

test('핵심 어휘를 넘기면 다음 단어를 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  const section = screen.getByRole('region', { name: '핵심 어휘' })
  expect(within(section).getByText('1 / 3')).toBeInTheDocument()
  expect(within(section).getByText('habit')).toBeInTheDocument()
  expect(within(section).getByRole('button', { name: '이전' })).toBeDisabled()

  await user.click(within(section).getByRole('button', { name: '다음' }))

  expect(within(section).getByText('2 / 3')).toBeInTheDocument()
  expect(within(section).getByText('repeat')).toBeInTheDocument()
  expect(within(section).getByRole('button', { name: '이전' })).toBeEnabled()
})

test('마지막 어휘에서는 퀴즈 풀기로 넘어간다', async () => {
  const user = userEvent.setup()
  renderPage()

  const section = screen.getByRole('region', { name: '핵심 어휘' })
  await user.click(within(section).getByRole('button', { name: '다음' }))
  await user.click(within(section).getByRole('button', { name: '다음' }))

  expect(within(section).getByText('shape')).toBeInTheDocument()
  expect(within(section).getByRole('link', { name: '퀴즈 풀기' })).toHaveAttribute(
    'href',
    '/today-sentence/quiz',
  )
})

test('즐겨찾기를 누르면 눌린 상태가 된다', async () => {
  const user = userEvent.setup()
  renderPage()

  const favorite = screen.getByRole('button', { name: 'habit 즐겨찾기' })
  expect(favorite).toHaveAttribute('aria-pressed', 'false')

  await user.click(favorite)

  expect(screen.getByRole('button', { name: 'habit 즐겨찾기' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('사이드바에 퀴즈 안내와 지난 문장을 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  const quiz = screen.getByRole('region', { name: '오늘의 퀴즈' })
  expect(
    within(quiz).getByText('빈칸 채우기 · 뜻 맞추기 · 질문형 3문제 · +10 XP'),
  ).toBeInTheDocument()
  expect(within(quiz).getByRole('link', { name: '퀴즈 풀고 XP 받기' })).toHaveAttribute(
    'href',
    '/today-sentence/quiz',
  )

  await user.click(within(quiz).getByRole('button', { name: '핵심 어휘 내 단어팩에 저장' }))
  expect(within(quiz).getByRole('button', { name: '내 단어팩에 저장했어요' })).toBeDisabled()

  const past = screen.getByRole('region', { name: '지난 문장' })
  expect(within(past).getAllByRole('listitem')).toHaveLength(4)
  expect(within(past).getAllByRole('img', { name: '퀴즈 완료' })).toHaveLength(3)
})
