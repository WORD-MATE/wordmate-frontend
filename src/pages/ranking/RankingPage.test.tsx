import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import RankingPage from '@/pages/ranking/RankingPage'
import { rankStudents, rankingStudents } from '@/pages/ranking/rankingData'

const renderPage = () =>
  render(
    <MemoryRouter>
      <RankingPage />
    </MemoryRouter>,
  )

const podiumNames = () =>
  within(screen.getByRole('list', { name: '상위 3명' }))
    .getAllByRole('listitem')
    .map((item) => item.textContent)

test('주간 상위 3명을 2·1·3위 순으로 보여준다', () => {
  renderPage()

  const names = podiumNames()
  expect(names).toHaveLength(3)
  expect(names[0]).toContain('안율')
  expect(names[1]).toContain('조성목')
  expect(names[2]).toContain('한국')
  expect(names[1]).toContain('1,840 XP')
})

test('4위부터는 목록으로 보여준다', () => {
  renderPage()

  const rows = screen.getAllByRole('listitem').filter((row) => row.textContent?.includes('XP'))
  const fourth = rows.find((row) => row.textContent?.includes('양지우'))
  expect(fourth).toHaveTextContent('1학년 3반 · 실버')
  expect(fourth).toHaveTextContent('1,549')
})

test('내 순위 카드에 순위와 다음 순위까지 남은 XP를 보여준다', () => {
  renderPage()

  const card = screen.getByRole('region', { name: '내 순위' })
  const ranked = rankStudents(rankingStudents, 'school', 'weekly')
  const me = ranked.find((student) => student.me)
  if (!me) throw new Error('내 순위를 찾지 못했습니다')

  expect(within(card).getByText(`${me.rank}위`)).toBeInTheDocument()
  expect(within(card).getByText('이번 주 XP')).toBeInTheDocument()
  expect(within(card).getByText('412')).toBeInTheDocument()
  expect(within(card).getByText('실버')).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: '다음 순위까지' })).toBeInTheDocument()
})

test('범위를 바꾸면 그 범위의 순위만 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '2학년 2반' }))

  const names = podiumNames()
  expect(names[1]).toContain('한국')
  expect(screen.queryByText('조성목')).not.toBeInTheDocument()

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(within(card).getByText('4위')).toBeInTheDocument()
})

test('기간을 바꾸면 그 기간의 XP로 순위를 매긴다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '전체' }))

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(within(card).getByText('전체 XP')).toBeInTheDocument()
  expect(within(card).getByText('4,020')).toBeInTheDocument()
  expect(podiumNames()[1]).toContain('18,240 XP')
})

test('친구 범위에서는 친구와 나만 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '친구' }))

  const rows = screen.getAllByRole('listitem').filter((row) => row.textContent?.includes('XP'))
  expect(rows).toHaveLength(5)
  expect(screen.queryByText('이서연')).not.toBeInTheDocument()
})

test('꼴찌면 다음 순위까지 진행이 0%다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '2학년 2반' }))

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(within(card).getByText('4위')).toBeInTheDocument()
  expect(within(card).getByRole('progressbar', { name: '다음 순위까지' })).toHaveAttribute(
    'aria-valuenow',
    '0',
  )
})

test('순위 변동을 글로도 읽어준다', () => {
  renderPage()

  const card = screen.getByRole('region', { name: '내 순위' })
  expect(within(card).getByText(/순위 5계단 상승/)).toBeInTheDocument()
})
