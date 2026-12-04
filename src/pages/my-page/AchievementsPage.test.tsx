import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AchievementsPage from '@/pages/my-page/AchievementsPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AchievementsPage />
    </MemoryRouter>,
  )

test('전체 진행과 업적 카드를 보여준다', () => {
  renderPage()

  const summary = screen.getByRole('region', { name: '달성한 업적' })
  expect(within(summary).getByText('6')).toBeInTheDocument()
  expect(within(summary).getByText('/11')).toBeInTheDocument()
  expect(within(summary).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '55')

  expect(screen.getAllByRole('listitem')).toHaveLength(11)
  expect(screen.getByText('7일 연속 학습')).toBeInTheDocument()
  expect(screen.getByText('2026.11.07 달성')).toBeInTheDocument()
  expect(screen.getByText('6/7')).toBeInTheDocument()
})

test('진행 중 탭은 아직 못 받은 업적만 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '진행 중 5' }))

  expect(screen.getAllByRole('listitem')).toHaveLength(5)
  expect(screen.queryByText('2026.11.07 달성')).not.toBeInTheDocument()
  expect(screen.getByRole('progressbar', { name: '아침형 학습자 진행률' })).toHaveAttribute(
    'aria-valuenow',
    '6',
  )
})

test('달성 탭은 받은 업적만 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '달성 6' }))

  expect(screen.getAllByRole('listitem')).toHaveLength(6)
  expect(screen.queryByText('아침형 학습자')).not.toBeInTheDocument()
  expect(screen.getByText('2026.03.04 달성')).toBeInTheDocument()
})
