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

  expect(screen.getByRole('status')).toHaveTextContent('1')

  tick(1)
  expect(screen.getByRole('status')).toHaveTextContent('2')

  tick(3)
  expect(screen.getByRole('status')).toHaveTextContent('5')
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

test('60초가 지나면 스스로 닫힌다', () => {
  vi.useFakeTimers()
  const onClose = vi.fn()
  render(<QuickMatchDialog onClose={onClose} />)

  tick(QUICK_MATCH_TIMEOUT_SECONDS - 1)
  expect(onClose).not.toHaveBeenCalled()

  tick(1)
  expect(onClose).toHaveBeenCalled()
})

test('닫힌 뒤에는 타이머가 돌지 않는다', () => {
  vi.useFakeTimers()
  const onClose = vi.fn()
  const { unmount } = render(<QuickMatchDialog onClose={onClose} />)

  unmount()
  tick(90)

  expect(onClose).not.toHaveBeenCalled()
})
