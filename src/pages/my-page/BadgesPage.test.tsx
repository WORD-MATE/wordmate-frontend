import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import BadgesPage from '@/pages/my-page/BadgesPage'
import MyPage from '@/pages/my-page/MyPage'
import { resetFeaturedBadgeId } from '@/pages/my-page/featuredBadgeStore'

beforeEach(() => {
  resetFeaturedBadgeId()
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <BadgesPage />
    </MemoryRouter>,
  )

test('월별로 묶인 배지와 받은 배지 수를 보여준다', () => {
  renderPage()

  const sidebar = screen.getByRole('region', { name: '받은 배지' })
  expect(within(sidebar).getByRole('heading', { name: '받은 배지 10개' })).toBeInTheDocument()

  const november = screen.getByRole('region', { name: '2026년 11월' })
  expect(within(november).getAllByRole('listitem')).toHaveLength(1)
  expect(within(november).getByText('10월 5주차 주간 상위 10%')).toBeInTheDocument()
  expect(within(november).getByText('최종 28위 · 11.02 받음')).toBeInTheDocument()

  expect(screen.getByRole('region', { name: '2026년 9월' })).toBeInTheDocument()
  expect(screen.getAllByRole('listitem')).toHaveLength(14)
})

test('기간 탭으로 주간·월간을 거른다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '월간' }))

  expect(screen.getByText('9월 월간 상위 10%')).toBeInTheDocument()
  expect(screen.queryByText('10월 5주차 주간 상위 10%')).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: '2026년 11월' })).not.toBeInTheDocument()
})

test('배지를 누르면 대표 배지가 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  const gold = screen.getByRole('button', { name: /8월 4주차 주간 금/ })
  const target = screen.getByRole('button', { name: /9월 4주차 주간 은/ })
  expect(gold).toHaveAttribute('aria-pressed', 'true')

  await user.click(target)

  expect(target).toHaveAttribute('aria-pressed', 'true')
  expect(gold).toHaveAttribute('aria-pressed', 'false')
  expect(within(target).getByText('대표')).toBeInTheDocument()
})

test('배지 페이지에서 고른 대표 배지를 마이페이지도 그대로 쓴다', async () => {
  const user = userEvent.setup()
  const badges = renderPage()

  await user.click(screen.getByRole('button', { name: /10월 3주차 주간 동/ }))
  badges.unmount()

  render(
    <MemoryRouter>
      <MyPage />
    </MemoryRouter>,
  )

  const section = screen.getByRole('region', { name: '랭킹 배지' })
  const picked = within(section).getByRole('button', { name: /10월 3주차 주간 동/ })
  expect(picked).toHaveAttribute('aria-pressed', 'true')
  expect(within(picked).getByText('대표 배지')).toBeInTheDocument()
})
