import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { createBattleRoom } from '@/api/battles'
import { getPacks } from '@/api/packs'
import CreateRoomPage from '@/pages/battle/CreateRoomPage'
import { packsFixture, roomFixture } from '@/pages/battle/battleTestFixtures'

vi.mock('@/api/battles', () => ({ createBattleRoom: vi.fn() }))
vi.mock('@/api/packs', () => ({ getPacks: vi.fn() }))

const navigate = vi.fn()

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return { ...actual, useNavigate: () => navigate }
})

beforeEach(() => {
  navigate.mockClear()
  vi.mocked(createBattleRoom).mockResolvedValue(roomFixture)
  vi.mocked(getPacks).mockImplementation(({ type }) =>
    Promise.resolve({
      items: packsFixture.filter((pack) => pack.type === type),
      nextCursor: null,
    }),
  )
})

const renderPage = async () => {
  render(
    <MemoryRouter>
      <CreateRoomPage />
    </MemoryRouter>,
  )
  await screen.findByRole('radio', { name: /수능 필수 영단어 Day 12/ })
}

const summary = () => within(screen.getByRole('region', { name: '이렇게 만들어요' }))

const summaryValue = (term: string) =>
  within(summary().getByText(term).parentElement as HTMLElement).getByRole('definition').textContent

test('불러온 단어팩으로 기본 요약을 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('heading', { name: '대결방 만들기' })).toBeInTheDocument()
  expect(summaryValue('단어팩')).toBe('수능 필수 영단어 Day 12')
  expect(summaryValue('문제 방식')).toBe('영어 4지선다')
  expect(summaryValue('문항')).toBe('10문항 · 10초')
  expect(summaryValue('예상 시간')).toBe('약 2분')
  expect(summaryValue('인원')).toBe('최대 8명')
})

test('기본 단어팩과 내 단어팩을 함께 보여준다', async () => {
  await renderPage()

  expect(screen.getByText('기본 단어팩 · 24단어')).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: /중간고사 대비/ })).toBeInTheDocument()
  expect(screen.getByText('단어 10개 이상인 단어팩만 고를 수 있어요')).toBeInTheDocument()
})

test('단어팩을 바꾸면 요약이 따라 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: /중간고사 대비/ }))

  expect(screen.getByRole('radio', { name: /중간고사 대비/ })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  expect(summaryValue('단어팩')).toBe('중간고사 대비')
})

test('문제 방식을 바꾸면 요약이 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '영어 보고 뜻 고르기' }))

  expect(summaryValue('문제 방식')).toBe('뜻 4지선다')
})

test('문항 수와 시간을 바꾸면 문항과 예상 시간이 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '30문항' }))
  await user.click(screen.getByRole('radio', { name: '15초' }))

  expect(summaryValue('문항')).toBe('30문항 · 15초')
  expect(summaryValue('예상 시간')).toBe('약 8분')
})

test('인원 슬라이더를 움직이면 인원이 바뀐다', async () => {
  await renderPage()

  const slider = screen.getByRole('slider', { name: '최대 인원' })
  expect(slider).toHaveValue('8')
  expect(slider).toHaveAttribute('min', '2')
  expect(slider).toHaveAttribute('max', '30')

  fireEvent.change(slider, { target: { value: '16' } })

  expect(slider).toHaveValue('16')
  expect(screen.getByText('16명')).toBeInTheDocument()
  expect(summaryValue('인원')).toBe('최대 16명')
})

test('방 만들기를 누르면 고른 설정으로 방을 만들고 대기실로 간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '30문항' }))
  await user.click(screen.getByRole('button', { name: '방 만들기' }))

  expect(createBattleRoom).toHaveBeenCalledWith({
    packId: 'pack-1',
    questionType: 'KO_TO_EN_CHOICE',
    questionCount: 30,
    timeLimitSec: 10,
    maxParticipants: 8,
  })
  expect(navigate).toHaveBeenCalledWith('/battle/rooms/K7Q2MX')
})

test('방을 만들지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(createBattleRoom).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.click(screen.getByRole('button', { name: '방 만들기' }))

  expect(await screen.findByText('방을 만들지 못했어요. 다시 시도해주세요.')).toBeInTheDocument()
  expect(navigate).not.toHaveBeenCalled()
})

test('단어팩을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  vi.mocked(getPacks).mockRejectedValue(new Error('boom'))
  render(
    <MemoryRouter>
      <CreateRoomPage />
    </MemoryRouter>,
  )

  expect(await screen.findByText('단어팩을 불러오지 못했어요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
})

test('단어팩 축에서 화살표 키로 선택을 옮긴다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const first = screen.getByRole('radio', { name: /수능 필수 영단어 Day 12/ })
  expect(first).toHaveAttribute('tabindex', '0')
  first.focus()
  await user.keyboard('{ArrowRight}')

  const second = screen.getByRole('radio', { name: /중간고사 대비/ })
  expect(second).toHaveAttribute('aria-checked', 'true')
  expect(second).toHaveFocus()
  expect(summaryValue('단어팩')).toBe('중간고사 대비')
})
