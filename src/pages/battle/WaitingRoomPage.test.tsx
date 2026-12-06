import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { getBattleRoom } from '@/api/battles'
import { getMe } from '@/api/users'
import WaitingRoomPage from '@/pages/battle/WaitingRoomPage'
import { meFixture, roomFixture } from '@/pages/battle/battleTestFixtures'
import { paths } from '@/routes/paths'

vi.mock('@/api/battles', () => ({ getBattleRoom: vi.fn() }))
vi.mock('@/api/users', () => ({ getMe: vi.fn() }))

beforeEach(() => {
  vi.mocked(getBattleRoom).mockResolvedValue(roomFixture)
  vi.mocked(getMe).mockResolvedValue(meFixture)
})

const renderPage = async () => {
  render(
    <MemoryRouter initialEntries={['/battle/rooms/K7Q2MX']}>
      <Routes>
        <Route path={paths.battleWaitingRoom} element={<WaitingRoomPage />} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByLabelText('초대 코드 K 7 Q 2 M X')
}

const setClipboard = (writeText = vi.fn().mockResolvedValue(undefined)) => {
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText },
    configurable: true,
  })
  return writeText
}

test('초대 코드로 방을 불러와 방 정보를 보여준다', async () => {
  await renderPage()

  expect(getBattleRoom).toHaveBeenCalledWith('K7Q2MX')
  expect(screen.getByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(screen.getByText('영어 4지선다')).toBeInTheDocument()
  expect(screen.getByText('10문항 · 문항당 10초')).toBeInTheDocument()
})

test('참가자 수와 진행 바를 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('heading', { name: '참가자 2 / 8명' })).toBeInTheDocument()
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  expect(screen.getAllByText('기다리는 중')).toHaveLength(6)
  expect(screen.getByText('방장')).toBeInTheDocument()
})

test('내 참가자에는 (나)를 붙이고 학년·티어를 보여준다', async () => {
  await renderPage()

  expect(await screen.findByText('한국 (나)')).toBeInTheDocument()
  expect(screen.getByText('2학년 2반 · 실버')).toBeInTheDocument()
  expect(screen.getByText('안율')).toBeInTheDocument()
})

test('시작하기 버튼은 진행 화면으로 이어진다', async () => {
  await renderPage()

  expect(screen.getByRole('link', { name: '2명으로 시작하기' })).toHaveAttribute(
    'href',
    '/battle/rooms/K7Q2MX/live',
  )
})

test('참가자가 혼자면 시작할 수 없다', async () => {
  vi.mocked(getBattleRoom).mockResolvedValue({
    ...roomFixture,
    participants: [roomFixture.participants[0]],
  })
  await renderPage()

  expect(screen.getByRole('button', { name: '1명으로 시작하기' })).toBeDisabled()
})

test('코드 복사를 누르면 클립보드에 넣고 알려준다', async () => {
  const user = userEvent.setup()
  const writeText = setClipboard()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '코드 복사' }))

  expect(writeText).toHaveBeenCalledWith('K7Q2MX')
  expect(screen.getByRole('button', { name: '복사했어요' })).toBeInTheDocument()
})

test('링크 공유를 누르면 서버가 준 초대 링크를 복사한다', async () => {
  const user = userEvent.setup()
  const writeText = setClipboard()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '링크 공유' }))

  expect(writeText).toHaveBeenCalledWith('https://wordmate.app/battle/join/K7Q2MX')
})

test('복사가 막히면 그 사실을 알려준다', async () => {
  const user = userEvent.setup()
  setClipboard(vi.fn().mockRejectedValue(new Error('denied')))
  await renderPage()

  await user.click(screen.getByRole('button', { name: '코드 복사' }))

  expect(screen.getByRole('button', { name: '복사하지 못했어요' })).toBeInTheDocument()
  expect(screen.getByText('복사가 막혀 있어요. 코드를 직접 적어 주세요.')).toBeInTheDocument()
})

test('방을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  vi.mocked(getBattleRoom).mockRejectedValue(new Error('boom'))
  render(
    <MemoryRouter initialEntries={['/battle/rooms/NOPE12']}>
      <Routes>
        <Route path={paths.battleWaitingRoom} element={<WaitingRoomPage />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(
    await screen.findByText('대기실을 불러오지 못했어요. 코드가 맞는지 확인해 주세요.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
})
