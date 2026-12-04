import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import XpHistoryPage from '@/pages/my-page/XpHistoryPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <XpHistoryPage />
    </MemoryRouter>,
  )

test('날짜별 내역과 합계를 보여준다', () => {
  renderPage()

  const today = screen.getByRole('region', { name: '오늘 · 11월 8일' })
  expect(within(today).getByText('+49 XP')).toBeInTheDocument()
  expect(within(today).getAllByRole('listitem')).toHaveLength(2)
  expect(within(today).getByText('수능 필수 영단어 Day 12 · 4지선다 17/20')).toBeInTheDocument()
  expect(within(today).getByText('학습 · 07:40')).toBeInTheDocument()
  expect(within(today).getByText('+34')).toBeInTheDocument()

  expect(screen.getAllByRole('region')).toHaveLength(8)
})

test('차감된 XP는 음수로 보여준다', () => {
  renderPage()

  const day = screen.getByRole('region', { name: '11월 2일 (월)' })
  expect(within(day).getByText('반복 대결 점수 회수')).toBeInTheDocument()
  expect(within(day).getByText('운영 조정 · 15:00')).toBeInTheDocument()
  expect(within(day).getByText('-40')).toBeInTheDocument()
  expect(within(day).getByText('-40 XP')).toBeInTheDocument()
})

test('분류 탭으로 내역을 거른다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '오늘의 문장' }))

  expect(screen.getAllByRole('listitem')).toHaveLength(2)
  expect(screen.getAllByText('오늘의 문장 퀴즈 완료')).toHaveLength(2)
  expect(screen.queryByRole('region', { name: '오늘 · 11월 8일' })).not.toBeInTheDocument()
  expect(screen.getByRole('region', { name: '11월 7일 (토)' })).toBeInTheDocument()
})

test('누적 XP와 오늘 얻은 XP를 보여준다', () => {
  renderPage()

  const summary = screen.getByRole('region', { name: '누적 XP' })
  expect(within(summary).getByText('2,340')).toBeInTheDocument()
  expect(within(summary).getByText('49 / 500')).toBeInTheDocument()
  expect(within(summary).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '49')
  expect(within(summary).getByRole('progressbar')).toHaveAttribute('aria-valuemax', '500')
})
