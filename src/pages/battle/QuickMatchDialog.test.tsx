import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { enterMatchmaking, leaveMatchmaking } from '@/api/battles'
import QuickMatchDialog, { QUICK_MATCH_TIMEOUT_SECONDS } from '@/pages/battle/QuickMatchDialog'

vi.mock('@/api/battles', () => ({
  enterMatchmaking: vi.fn(),
  leaveMatchmaking: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(enterMatchmaking).mockResolvedValue({
    queuedAt: '2026-11-08T00:00:00.000Z',
    timeoutAt: '2026-11-08T00:01:00.000Z',
  })
  vi.mocked(leaveMatchmaking).mockResolvedValue(undefined)
})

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

test('열면 매칭 대기열에 들어간다', () => {
  render(<QuickMatchDialog onClose={() => {}} />)

  expect(enterMatchmaking).toHaveBeenCalledTimes(1)
})

test('매칭 취소를 누르면 대기열에서 빠지고 닫는다', async () => {
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={onClose} />)

  await user.click(screen.getByRole('button', { name: '매칭 취소' }))

  expect(leaveMatchmaking).toHaveBeenCalledTimes(1)
  expect(onClose).toHaveBeenCalledTimes(1)
})

test('대기열에 들어가지 못하면 안내를 보여준다', async () => {
  vi.mocked(enterMatchmaking).mockRejectedValue(new Error('boom'))
  render(<QuickMatchDialog onClose={() => {}} />)

  expect(
    await screen.findByText('매칭 대기열에 들어가지 못했어요. 잠시 뒤 다시 시도해 주세요.'),
  ).toBeInTheDocument()
})

test('Escape로 닫는다', async () => {
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={onClose} />)

  await user.keyboard('{Escape}')

  expect(onClose).toHaveBeenCalled()
})

test('60초가 되면 스스로 닫히고 숫자는 60을 넘지 않는다', async () => {
  vi.useFakeTimers()
  const onClose = vi.fn()
  render(<QuickMatchDialog onClose={onClose} />)

  tick(QUICK_MATCH_TIMEOUT_SECONDS - 2)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('59')
  expect(onClose).not.toHaveBeenCalled()

  tick(1)
  expect(screen.getByTestId('quick-match-seconds')).toHaveTextContent('60')
  expect(onClose).toHaveBeenCalledTimes(1)

  await act(async () => {})
  expect(leaveMatchmaking).toHaveBeenCalledTimes(1)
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

test('모달이 사라지면 대기열에서 빠진다', async () => {
  const { unmount } = render(<QuickMatchDialog onClose={() => {}} />)

  unmount()

  await waitFor(() => expect(leaveMatchmaking).toHaveBeenCalledTimes(1))
})

test('대기열 입장 요청이 끝난 뒤에 퇴장 요청을 보낸다', async () => {
  let release = () => {}
  vi.mocked(enterMatchmaking).mockReturnValue(
    new Promise((resolve) => {
      release = () =>
        resolve({ queuedAt: '2026-11-08T00:00:00.000Z', timeoutAt: '2026-11-08T00:01:00.000Z' })
    }),
  )

  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={() => {}} />)

  await user.click(screen.getByRole('button', { name: '매칭 취소' }))
  expect(leaveMatchmaking).not.toHaveBeenCalled()

  await act(async () => {
    release()
  })

  await waitFor(() => expect(leaveMatchmaking).toHaveBeenCalledTimes(1))
})

test('대기열에 들어가지 못했으면 퇴장 요청을 보내지 않는다', async () => {
  vi.mocked(enterMatchmaking).mockRejectedValue(new Error('boom'))

  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={() => {}} />)

  await screen.findByText('매칭 대기열에 들어가지 못했어요. 잠시 뒤 다시 시도해 주세요.')
  await user.click(screen.getByRole('button', { name: '매칭 취소' }))

  await act(async () => {})
  expect(leaveMatchmaking).not.toHaveBeenCalled()
})
