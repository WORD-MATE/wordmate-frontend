import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import StudyLogPage from '@/pages/study-log/StudyLogPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <StudyLogPage />
    </MemoryRouter>,
  )

const summary = () => screen.getByRole('region', { name: '학습 요약' })

test('주간 학습 요약과 최근 풀이 기록을 보여준다', () => {
  renderPage()

  const card = summary()
  expect(within(card).getByText('150')).toBeInTheDocument()
  expect(within(card).getByText('212')).toBeInTheDocument()
  expect(within(card).getByText('82.1')).toBeInTheDocument()

  const sessions = screen.getByRole('region', { name: '최근 풀이 기록' })
  expect(within(sessions).getAllByRole('listitem')).toHaveLength(4)
  expect(within(sessions).getByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(within(sessions).getByText('85%')).toBeInTheDocument()
  expect(within(sessions).getByText('17/20 정답 · 영→한')).toBeInTheDocument()
})

test('기간 탭을 바꾸면 지표가 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '오늘' }))

  const card = summary()
  expect(within(card).getByText('36')).toBeInTheDocument()
  expect(within(card).getByText('87.5')).toBeInTheDocument()
  expect(within(card).queryByText('150')).not.toBeInTheDocument()
})

test('풀이 기록 카드는 상세로 연결한다', () => {
  renderPage()

  expect(screen.getByRole('link', { name: /수능 필수 영단어 Day 12/ })).toHaveAttribute(
    'href',
    '/study-log/session-12',
  )
})

test('이번 주 학습량 막대를 요일별로 보여준다', () => {
  renderPage()

  const chart = screen.getByRole('region', { name: '이번 주 학습량' })
  const bars = within(chart).getAllByRole('listitem')

  expect(bars).toHaveLength(7)
  expect(bars[0]).toHaveAccessibleName('월요일 32개')
  expect(bars[5]).toHaveAccessibleName('토요일 36개')
})

test('학습 캘린더에서 이전 달로 이동한다', async () => {
  const user = userEvent.setup()
  renderPage()

  const calendar = screen.getByRole('region', { name: '학습 캘린더' })
  expect(within(calendar).getByText('4일 연속 학습 중')).toBeInTheDocument()
  expect(within(calendar).getByText('2026년 11월')).toBeInTheDocument()
  expect(within(calendar).getByText('· 7일 학습')).toBeInTheDocument()
  expect(within(calendar).getByRole('button', { name: '다음 달' })).toBeDisabled()

  expect(within(calendar).getByRole('img', { name: '11월 8일 학습함' })).toBeInTheDocument()
  expect(within(calendar).getByRole('img', { name: '11월 4일' })).toBeInTheDocument()

  await user.click(within(calendar).getByRole('button', { name: '이전 달' }))

  expect(within(calendar).getByText('2026년 10월')).toBeInTheDocument()
  expect(within(calendar).getByText('· 12일 학습')).toBeInTheDocument()
  expect(within(calendar).getByRole('button', { name: '다음 달' })).toBeEnabled()
})
