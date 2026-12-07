import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { getBattleResult } from '@/api/battles'
import { reportUser } from '@/api/social'
import { getMe } from '@/api/users'
import BattleResultPage from '@/pages/battle/BattleResultPage'
import { meFixture, resultFixture } from '@/pages/battle/battleTestFixtures'
import { paths } from '@/routes/paths'

vi.mock('@/api/battles', () => ({ getBattleResult: vi.fn() }))
vi.mock('@/api/social', () => ({ reportUser: vi.fn() }))
vi.mock('@/api/users', () => ({ getMe: vi.fn() }))

beforeEach(() => {
  vi.mocked(getBattleResult).mockResolvedValue(resultFixture)
  vi.mocked(getMe).mockResolvedValue(meFixture)
  vi.mocked(reportUser).mockResolvedValue({ reportId: 'report-1' })
})

const renderPage = async () => {
  render(
    <MemoryRouter initialEntries={['/battle/rooms/battle-1/result']}>
      <Routes>
        <Route path={paths.battleResult} element={<BattleResultPage />} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByRole('group', { name: '내 결과' })
}

test('내 순위에 맞는 헤딩과 시상대를 보여준다', async () => {
  await renderPage()

  expect(getBattleResult).toHaveBeenCalledWith('battle-1')
  expect(screen.getByRole('heading', { name: '1위! 축하해요' })).toBeInTheDocument()

  const podium = screen.getByRole('list', { name: '상위 3명' })
  const places = within(podium).getAllByRole('listitem')
  expect(places).toHaveLength(3)
  expect(places.map((place) => place.textContent)).toEqual(
    expect.arrayContaining([expect.stringContaining('한국')]),
  )
})

test('내 점수 카드를 보여준다', async () => {
  await renderPage()

  const card = screen.getByRole('group', { name: '내 결과' })
  expect(within(card).getByText('1,320')).toBeInTheDocument()
  expect(within(card).getByText('/10')).toBeInTheDocument()
  expect(within(card).getByText('+30')).toBeInTheDocument()
})

test('전체 순위를 순위대로 보여준다', async () => {
  await renderPage()

  const rows = screen.getAllByRole('listitem').filter((row) => row.textContent?.includes('개 정답'))
  expect(rows).toHaveLength(3)
  expect(rows[0]).toHaveTextContent('한국 · 9개 정답')
  expect(rows[2]).toHaveTextContent('안율 · 7개 정답')
})

test('내 줄에는 신고 버튼이 없다', async () => {
  await renderPage()

  expect(screen.queryByRole('button', { name: '한국 신고' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '옥물결 신고' })).toBeInTheDocument()
})

test('신고를 보내면 서버에 사유를 넘기고 신고함으로 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('radio', { name: '불쾌한 리액션' }))
  await user.click(screen.getByRole('button', { name: '신고하기' }))

  expect(reportUser).toHaveBeenCalledWith({
    targetId: 'friend-1',
    reason: 'OFFENSIVE_REACTION',
    detail: undefined,
    battleId: 'battle-1',
  })

  const reported = await screen.findByRole('button', { name: '옥물결 신고함' })
  expect(reported).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getByRole('button', { name: '안율 신고' })).not.toHaveAttribute(
    'aria-disabled',
    'true',
  )
})

test('신고를 보내지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(reportUser).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('radio', { name: '불쾌한 리액션' }))
  await user.click(screen.getByRole('button', { name: '신고하기' }))

  expect(await screen.findByText('신고를 보내지 못했어요. 다시 시도해주세요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '옥물결 신고' })).toBeInTheDocument()
})

test('모달을 취소하면 신고 상태가 그대로다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('button', { name: '취소' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(reportUser).not.toHaveBeenCalled()
})

test('틀린 단어와 오답노트 링크를 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('heading', { name: '틀린 단어 1' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '오답노트로' })).toHaveAttribute('href', '/wrong-notes')
  expect(screen.getByText('anticipate')).toBeInTheDocument()
  expect(screen.getByText('예상하다, 기대하다')).toBeInTheDocument()
})

test('결과를 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  vi.mocked(getBattleResult).mockRejectedValue(new Error('boom'))
  render(
    <MemoryRouter initialEntries={['/battle/rooms/battle-1/result']}>
      <Routes>
        <Route path={paths.battleResult} element={<BattleResultPage />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(await screen.findByText('결과를 불러오지 못했어요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
})

test('내 정보를 불러오지 못해도 순위와 점수로 내 줄을 찾는다', async () => {
  vi.mocked(getMe).mockRejectedValue(new Error('boom'))
  await renderPage()

  const card = screen.getByRole('group', { name: '내 결과' })
  expect(within(card).getByText('9')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '한국 신고' })).not.toBeInTheDocument()
})

test('공동 1위도 시상대에 모두 올린다', async () => {
  vi.mocked(getBattleResult).mockResolvedValue({
    ...resultFixture,
    ranking: resultFixture.ranking.map((entry, order) =>
      order === 1 ? { ...entry, rank: 1, score: 1320 } : entry,
    ),
  })
  await renderPage()

  const podium = screen.getByRole('list', { name: '상위 3명' })
  const places = within(podium).getAllByRole('listitem')
  expect(places).toHaveLength(3)
  expect(places.map((place) => place.textContent).join(' ')).toContain('옥물결')
})
