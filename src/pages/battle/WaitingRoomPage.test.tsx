import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import WaitingRoomPage from '@/pages/battle/WaitingRoomPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <WaitingRoomPage />
    </MemoryRouter>,
  )

const setClipboard = (writeText = vi.fn().mockResolvedValue(undefined)) => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
  return writeText
}

test('초대 코드와 방 정보를 보여준다', () => {
  renderPage()

  expect(screen.getByLabelText('초대 코드 K 7 Q 2 M X')).toBeInTheDocument()
  expect(screen.getByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(screen.getByText('10문항 · 문항당 10초')).toBeInTheDocument()
})

test('참가자 수와 진행 바를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '참가자 2 / 8명' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  expect(screen.getAllByText('기다리는 중')).toHaveLength(6)
  expect(screen.getByText('방장')).toBeInTheDocument()
})

test('코드 복사를 누르면 클립보드에 넣고 알려준다', async () => {
  const user = userEvent.setup()
  const writeText = setClipboard()
  renderPage()

  await user.click(screen.getByRole('button', { name: '코드 복사' }))

  expect(writeText).toHaveBeenCalledWith('K7Q2MX')
  expect(screen.getByRole('button', { name: '복사했어요' })).toBeInTheDocument()
})

test('링크 공유를 누르면 초대 링크를 복사한다', async () => {
  const user = userEvent.setup()
  const writeText = setClipboard()
  renderPage()

  await user.click(screen.getByRole('button', { name: '링크 공유' }))

  expect(writeText).toHaveBeenCalledWith('https://wordmate.app/battle/join/K7Q2MX')
})

test('방장은 내보낼 수 없다', () => {
  renderPage()

  expect(screen.queryByRole('button', { name: '한국 (나) 내보내기' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '안율 내보내기' })).toBeInTheDocument()
})

test('참가자를 내보내면 인원수와 버튼이 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(screen.getByRole('link', { name: '2명으로 시작하기' })).toHaveAttribute(
    'href',
    '/battle/rooms/K7Q2MX/live',
  )

  await user.click(screen.getByRole('button', { name: '안율 내보내기' }))

  expect(screen.getByRole('heading', { name: '참가자 1 / 8명' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  expect(screen.getAllByText('기다리는 중')).toHaveLength(7)
  expect(screen.getByRole('button', { name: '1명으로 시작하기' })).toBeDisabled()
})

test('복사가 막히면 그 사실을 알려준다', async () => {
  const user = userEvent.setup()
  setClipboard(vi.fn().mockRejectedValue(new Error('denied')))
  renderPage()

  await user.click(screen.getByRole('button', { name: '코드 복사' }))

  expect(screen.getByRole('button', { name: '복사하지 못했어요' })).toBeInTheDocument()
  expect(screen.getByText('복사가 막혀 있어요. 코드를 직접 적어 주세요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '링크 공유' })).toBeInTheDocument()
})
