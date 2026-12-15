import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import RankingPage from '@/pages/ranking/RankingPage'

const entry = (rank: number, userId: string, name: string, xp: number, classNo = 3) => ({
  rank,
  user: { userId, name, grade: 1, classNo, avatarId: 'a', tier: '실버' },
  xp,
})

const schoolItems = [
  entry(1, 'u-1', '조성목', 1840),
  entry(2, 'u-2', '안율', 1700),
  entry(3, 'me-1', '한국', 1600, 2),
  entry(4, 'u-4', '양지우', 1549),
]

const classItems = [entry(1, 'me-1', '한국', 1600, 2)]

const getRanking = vi.fn(({ scope }: { scope: string }) =>
  Promise.resolve({
    items: scope === 'CLASS' ? classItems : schoolItems,
    nextCursor: null,
    available: true,
    updatedAt: null,
  }),
)

const getMyRank = vi.fn(({ scope, period }: { scope: string; period: string }) =>
  Promise.resolve({
    rank: scope === 'CLASS' ? 1 : 3,
    topPercent: 18,
    xp: period === 'ALL' ? 4020 : 412,
    gapToNext: scope === 'CLASS' ? null : 100,
    change: 5,
    rankingPublic: true,
  }),
)

vi.mock('@/api/ranking', () => ({
  getRanking: (params: { scope: string }) => getRanking(params),
  getMyRank: (params: { scope: string; period: string }) => getMyRank(params),
}))

vi.mock('@/api/users', () => ({
  getMe: () =>
    Promise.resolve({
      userId: 'me-1',
      name: '한국',
      studentNumber: null,
      grade: 2,
      classNo: 2,
      number: 15,
      role: 'STUDENT',
      isAdmin: false,
      avatarId: 'a',
      representativeBadgeId: null,
      rankingPublic: true,
      rankingOnboarded: true,
      level: { level: 12, tier: '실버', totalXp: 2340, currentLevelXp: 140, nextLevelXp: 300 },
      teacherClasses: [],
    }),
}))

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <RankingPage />
    </MemoryRouter>,
  )

  await screen.findByRole('list', { name: '상위 3명' })
  return view
}

const podiumNames = () =>
  within(screen.getByRole('list', { name: '상위 3명' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

test('서버가 준 상위 3명을 2·1·3위 순으로 보여준다', async () => {
  await renderPage()

  const names = podiumNames()
  expect(names).toHaveLength(3)
  expect(names[0]).toContain('안율')
  expect(names[1]).toContain('조성목')
  expect(names[1]).toContain('1,840 XP')
  expect(names[2]).toContain('나')
})

test('4위부터는 목록으로 보여준다', async () => {
  await renderPage()

  const rows = screen.getAllByRole('listitem').filter((row) => row.textContent?.includes('XP'))
  const fourth = rows.find((row) => row.textContent?.includes('양지우'))
  expect(fourth).toHaveTextContent('1학년 3반 · 실버')
  expect(fourth).toHaveTextContent('1,549')
})

test('내 순위 카드에 순위와 다음 순위까지 남은 XP를 보여준다', async () => {
  await renderPage()

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(within(card).getByText('3위')).toBeInTheDocument()
  expect(within(card).getByText('이번 주 XP')).toBeInTheDocument()
  expect(within(card).getByText('412')).toBeInTheDocument()
  expect(within(card).getByText('실버')).toBeInTheDocument()
  expect(within(card).getByText('100 XP')).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: '다음 순위까지' })).toBeInTheDocument()
  expect(within(card).getByText(/순위 5계단 상승/)).toBeInTheDocument()
})

test('범위를 바꾸면 그 범위를 서버에 다시 물어본다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '2학년 2반' }))

  expect(getRanking).toHaveBeenCalledWith(expect.objectContaining({ scope: 'CLASS' }))
  expect(await screen.findByText('1위')).toBeInTheDocument()
  expect(screen.queryByText('조성목')).not.toBeInTheDocument()
})

test('기간을 바꾸면 그 기간으로 서버에 다시 물어본다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '전체' }))

  expect(getMyRank).toHaveBeenCalledWith(expect.objectContaining({ period: 'ALL' }))

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(await within(card).findByText('전체 XP')).toBeInTheDocument()
  expect(within(card).getByText('4,020')).toBeInTheDocument()
})

test('1위면 다음 순위까지 진행이 100%다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '2학년 2반' }))

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(await within(card).findByText('최고 기록')).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: '다음 순위까지' })).toHaveAttribute(
    'aria-valuenow',
    '100',
  )
})
