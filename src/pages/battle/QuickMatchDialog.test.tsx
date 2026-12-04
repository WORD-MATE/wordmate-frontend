import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QuickMatchDialog, { QUICK_MATCH_TIMEOUT_SECONDS } from '@/pages/battle/QuickMatchDialog'

const tick = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000)
  })

afterEach(() => {
  vi.useRealTimers()
})

test('1초마다 숫자가 올라간다', () => {
  vi.useFakeTimers()
  render(<QuickMatchDialog onClose={() => {}} />)

  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('1')

  tick(1)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('2')

  tick(3)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('5')
})

test('제목과 안내 문구를 보여준다', () => {
  render(<QuickMatchDialog onClose={() => {}} />)

  expect(screen.getByRole('dialog', { name: '상대를 찾고 있어요' })).toBeInTheDocument()
  expect(screen.getByText('60초 안에 상대가 없으면 자동으로 취소돼요')).toBeInTheDocument()
})

test('매칭 취소를 누르면 닫는다', async () => {
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={onClose} />)

  await user.click(screen.getByRole('button', { name: '매칭 취소' }))

  expect(onClose).toHaveBeenCalledTimes(1)
})

test('Escape로 닫는다', async () => {
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={onClose} />)

  await user.keyboard('{Escape}')

  expect(onClose).toHaveBeenCalled()
})

test('60초가 되면 스스로 닫히고 숫자는 60을 넘지 않는다', () => {
  vi.useFakeTimers()
  const onClose = vi.fn()
  render(<QuickMatchDialog onClose={onClose} />)

  tick(QUICK_MATCH_TIMEOUT_SECONDS - 2)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('59')
  expect(onClose).not.toHaveBeenCalled()

  tick(1)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('60')
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('시간이 더 지나도 onClose를 다시 부르지 않는다', () => {
  vi.useFakeTimers()
  const onClose = vi.fn()
  render(<QuickMatchDialog onClose={onClose} />)

  tick(QUICK_MATCH_TIMEOUT_SECONDS + 30)

  expect(onClose).toHaveBeenCalledTimes(1)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('60')
})

test('초 숫자는 보조기기에 읽히지 않는다', () => {
  vi.useFakeTimers()
  render(<QuickMatchDialog onClose={() => {}} />)

  expect(screen.getByTestId('quick-match-seconds')).toHaveAttribute('aria-hidden', 'true')
  expect(screen.queryByRole('status')).not.toBeInTheDocument()
})

test('닫힌 뒤에는 타이머가 돌지 않는다', () => {
  vi.useFakeTimers()
  const onClose = vi.fn()
  const { unmount } = render(<QuickMatchDialog onClose={onClose} />)

  unmount()
  tick(90)

  expect(onClose).not.toHaveBeenCalled()
})
