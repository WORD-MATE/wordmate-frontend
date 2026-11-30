import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import LiveBattlePage from '@/pages/battle/LiveBattlePage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <LiveBattlePage />
    </MemoryRouter>,
  )

const tick = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000)
  })

afterEach(() => {
  vi.useRealTimers()
})

test('첫 문항과 남은 시간, 실시간 순위를 보여준다', () => {
  renderPage()

  expect(screen.getByText('Q1/10')).toBeInTheDocument()
  expect(screen.getByText('알맞은 영어를 고르세요')).toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: '남은 시간' })).toHaveAttribute(
    'aria-valuenow',
    '10',
  )

  const ranking = screen.getByRole('region', { name: '실시간 순위' })
  expect(within(ranking).getAllByRole('listitem')).toHaveLength(4)
  expect(within(ranking).getByText('한국')).toBeInTheDocument()
})

test('1초마다 남은 시간이 줄어든다', () => {
  vi.useFakeTimers()
  renderPage()

  tick(3)

  expect(screen.getByRole('progressbar', { name: '남은 시간' })).toHaveAttribute(
    'aria-valuenow',
    '7',
  )
})

test('정답을 고르면 점수가 오르고 보기가 잠긴다', async () => {
  const user = userEvent.setup()
  renderPage()

  const answer = screen
    .getAllByRole('button', { name: /^\d/ })
    .find((button) => button.textContent?.includes('abandon'))
  if (!answer) throw new Error('정답 보기를 찾지 못했습니다')

  await user.click(answer)

  expect(screen.getByText('100점')).toBeInTheDocument()
  screen.getAllByRole('button', { name: /^\d/ }).forEach((button) => expect(button).toBeDisabled())
})

test('오답을 고르면 점수가 오르지 않는다', async () => {
  const user = userEvent.setup()
  renderPage()

  const wrong = screen
    .getAllByRole('button', { name: /^\d/ })
    .find((button) => !button.textContent?.includes('abandon'))
  if (!wrong) throw new Error('오답 보기를 찾지 못했습니다')

  await user.click(wrong)

  expect(screen.getByText('0점')).toBeInTheDocument()
})

test('시간이 다 되면 다음 문항으로 넘어간다', () => {
  vi.useFakeTimers()
  renderPage()

  tick(10)
  expect(screen.getByText('Q1/10')).toBeInTheDocument()

  tick(1)

  expect(screen.getByText('Q2/10')).toBeInTheDocument()
})

test('리액션을 누르면 눌린 상태로 표시한다', async () => {
  const user = userEvent.setup()
  renderPage()

  const fire = screen.getByRole('button', { name: '리액션 🔥' })
  await user.click(fire)

  expect(fire).toHaveAttribute('aria-pressed', 'true')
})

test('마지막 문항까지 끝나면 결과 안내를 보여준다', () => {
  vi.useFakeTimers()
  renderPage()

  for (let i = 0; i < 10; i += 1) {
    tick(10)
    tick(1)
  }

  expect(screen.getByRole('heading', { name: '대결이 끝났어요' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '대결로 돌아가기' })).toBeInTheDocument()
})
