import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AchievementsPage from '@/pages/my-page/AchievementsPage'

const badge = (
  badgeId: string,
  name: string,
  condition: string,
  earned: boolean,
  type: 'ACHIEVEMENT' | 'SEASON' = 'ACHIEVEMENT',
) => ({
  badgeId,
  type,
  name,
  description: `${name} 설명`,
  condition,
  imageUrl: '',
  earned,
  earnedAt: earned ? '2026-11-07T00:00:00Z' : null,
})

vi.mock('@/api/social', () => ({
  getBadges: () =>
    Promise.resolve([
      badge('a-1', '7일 연속 학습', '학습', true),
      badge('a-2', '첫 승리', '대결', false),
      badge('s-1', '주간 동', '랭킹', true, 'SEASON'),
    ]),
}))

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <AchievementsPage />
    </MemoryRouter>,
  )

  await screen.findByText('7일 연속 학습')
  return view
}

test('업적 달성 현황을 서버 데이터로 보여준다', async () => {
  await renderPage()

  const summary = screen.getByRole('region', { name: '달성한 업적' })
  expect(within(summary).getByText('1')).toBeInTheDocument()
  expect(within(summary).getByText('/2')).toBeInTheDocument()
  expect(within(summary).getByRole('progressbar', { name: '전체 업적 진행률' })).toHaveAttribute(
    'aria-valuenow',
    '50',
  )
})

test('시즌 배지는 업적 목록에서 제외한다', async () => {
  await renderPage()

  expect(screen.queryByText('주간 동')).not.toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(2)
})

test('달성·진행 중 탭으로 거른다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '달성 1' }))
  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByText('2026.11.07 달성')).toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: '진행 중 1' }))
  expect(screen.getByText('첫 승리')).toBeInTheDocument()
  expect(screen.getByText('아직 못 받았어요')).toBeInTheDocument()
})
