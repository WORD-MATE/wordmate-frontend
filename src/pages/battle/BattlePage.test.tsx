import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { getBattleHistory, joinBattleRoom } from '@/api/battles'
import BattlePage from '@/pages/battle/BattlePage'
import { historyFixture, roomFixture } from '@/pages/battle/battleTestFixtures'

vi.mock('@/api/battles', () => ({
  getBattleHistory: vi.fn(),
  joinBattleRoom: vi.fn(),
  enterMatchmaking: vi.fn(),
  leaveMatchmaking: vi.fn(),
}))

beforeEach(() => {
  vi.mocked(getBattleHistory).mockResolvedValue(historyFixture)
  vi.mocked(joinBattleRoom).mockResolvedValue(roomFixture)
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <BattlePage />
    </MemoryRouter>,
  )

const codeBox = (index: number) => screen.getByLabelText(`대결 코드 ${index}번째 자리`)

test('진입 카드 3종을 보여준다', () => {
  renderPage()

  expect(screen.getByRole('button', { name: /빠른 대결비슷한 실력/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /대결방 만들기/ })).toHaveAttribute(
    'href',
    '/battle/rooms/new',
  )
  expect(screen.getByRole('heading', { name: '코드로 참가' })).toBeInTheDocument()
})

test('내 대결 기록의 요약과 목록을 보여준다', async () => {
  renderPage()

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()

  const summary = screen.getByText('승률').parentElement as HTMLElement
  expect(within(summary).getByRole('definition')).toHaveTextContent('33')

  const record = screen.getByRole('link', { name: /수능 필수 영단어 Day 12/ })
  expect(record).toHaveAttribute('href', '/battle/rooms/battle-1/result')
  expect(record).toHaveTextContent('1위')
  expect(record).toHaveTextContent('1,320점')
  expect(screen.getByRole('link', { name: /IT 기술 영어/ })).toHaveTextContent('이탈')
})

test('기록이 없으면 안내를 보여준다', async () => {
  vi.mocked(getBattleHistory).mockResolvedValue({
    items: [],
    nextCursor: null,
    summary: { total: 0, winRate: null, avgAccuracy: null },
  })
  renderPage()

  expect(
    await screen.findByText('아직 대결 기록이 없어요. 빠른 대결로 첫 대결을 시작해 보세요.'),
  ).toBeInTheDocument()
})

test('기록을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  vi.mocked(getBattleHistory).mockRejectedValue(new Error('boom'))
  renderPage()

  expect(await screen.findByText('대결 기록을 불러오지 못했어요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
})

test('혼자 연습하기 버튼과 챌린지 링크를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('button', { name: /연습 모드/ })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /오늘의 챌린지/ })).toHaveAttribute(
    'href',
    '/battle/solo/challenge',
  )
})

test('코드를 다 채우고 참가를 누르면 대기실로 간다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(1))
  await user.keyboard('k7q2mx')
  await user.click(screen.getByRole('button', { name: '참가' }))

  expect(joinBattleRoom).toHaveBeenCalledWith('K7Q2MX')
})

test('참가하지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(joinBattleRoom).mockRejectedValue(new Error('boom'))
  renderPage()

  await user.click(codeBox(1))
  await user.keyboard('k7q2mx')
  await user.click(screen.getByRole('button', { name: '참가' }))

  expect(
    await screen.findByText('코드로 참가하지 못했어요. 코드를 다시 확인해 주세요.'),
  ).toBeInTheDocument()
})

test('코드를 다 채우기 전에는 참가를 누를 수 없다', () => {
  renderPage()

  expect(screen.getByRole('button', { name: '참가' })).toBeDisabled()
})

test('입력하면 다음 칸으로 넘어가고 6자리를 채우면 참가가 열린다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(1))
  await user.keyboard('ab12cd')

  expect(codeBox(1)).toHaveValue('A')
  expect(codeBox(2)).toHaveValue('B')
  expect(codeBox(6)).toHaveValue('D')
  expect(screen.getByRole('button', { name: '참가' })).toBeEnabled()
})

test('영숫자가 아닌 글자는 받지 않는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(1))
  await user.keyboard('-가!1')

  expect(codeBox(1)).toHaveValue('1')
  expect(screen.getByRole('button', { name: '참가' })).toBeDisabled()
})

test('백스페이스로 앞 칸을 지운다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(1))
  await user.keyboard('ab')
  await user.keyboard('{Backspace}')

  expect(codeBox(1)).toHaveValue('A')
  expect(codeBox(2)).toHaveValue('')
  expect(codeBox(2)).toHaveFocus()
})

test('붙여넣기하면 여러 칸을 한 번에 채운다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(1))
  await user.paste('k7q2mx')

  expect(codeBox(1)).toHaveValue('K')
  expect(codeBox(3)).toHaveValue('Q')
  expect(codeBox(6)).toHaveValue('X')
  expect(screen.getByRole('button', { name: '참가' })).toBeEnabled()
})

test('가운데 칸에 바로 입력하면 그 칸에 들어간다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(3))
  await user.keyboard('x')

  expect(codeBox(1)).toHaveValue('')
  expect(codeBox(2)).toHaveValue('')
  expect(codeBox(3)).toHaveValue('X')
})

test('앞 칸을 지워도 뒤 칸이 밀려오지 않는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(1))
  await user.keyboard('abc')

  await user.click(codeBox(1))
  await user.keyboard('{Backspace}')

  expect(codeBox(1)).toHaveValue('')
  expect(codeBox(2)).toHaveValue('B')
  expect(codeBox(3)).toHaveValue('C')
})

test('가운데부터 붙여넣으면 그 자리부터 채운다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(codeBox(3))
  await user.paste('mx')

  expect(codeBox(1)).toHaveValue('')
  expect(codeBox(3)).toHaveValue('M')
  expect(codeBox(4)).toHaveValue('X')
})
