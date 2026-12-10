import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import XpHistoryPage from '@/pages/my-page/XpHistoryPage'

const at = (daysAgo: number, hour: number, minute: number) => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  date.setHours(hour, minute, 0, 0)
  return date.toISOString()
}

const items = [
  {
    xpLogId: 'xp-1',
    source: 'STUDY' as const,
    title: '수능 필수 영단어 Day 12 · 4지선다 17/20',
    amount: 34,
    blockedReason: null,
    createdAt: at(0, 7, 40),
  },
  {
    xpLogId: 'xp-2',
    source: 'MORNING' as const,
    title: '오늘의 문장 퀴즈 완료',
    amount: 15,
    blockedReason: null,
    createdAt: at(0, 8, 10),
  },
  {
    xpLogId: 'xp-3',
    source: 'ADMIN_ADJUST' as const,
    title: '반복 대결 점수 회수',
    amount: -40,
    blockedReason: null,
    createdAt: at(6, 15, 0),
  },
]

vi.mock('@/api/users', () => ({
  getXpHistory: () => Promise.resolve({ items, nextCursor: null }),
  getRecentXpHistory: () => Promise.resolve(items),
  getMe: () =>
    Promise.resolve({
      userId: 'me-1',
      name: '한국',
      studentNumber: null,
      grade: 2,
      classNo: 2,
      number: 1,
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

const todayLabel = () => {
  const today = new Date()
  return `오늘 · ${today.getMonth() + 1}월 ${today.getDate()}일`
}

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <XpHistoryPage />
    </MemoryRouter>,
  )

  await screen.findByRole('region', { name: todayLabel() })
  return view
}

test('날짜별 내역과 합계를 보여준다', async () => {
  await renderPage()

  const today = screen.getByRole('region', { name: todayLabel() })
  expect(within(today).getByText('+49 XP')).toBeInTheDocument()
  expect(within(today).getAllByRole('listitem')).toHaveLength(2)
  expect(within(today).getByText('수능 필수 영단어 Day 12 · 4지선다 17/20')).toBeInTheDocument()
  expect(within(today).getByText('학습 · 07:40')).toBeInTheDocument()
  expect(within(today).getByText('+34')).toBeInTheDocument()
})

test('차감된 XP는 음수로 보여준다', async () => {
  await renderPage()

  const past = new Date()
  past.setDate(past.getDate() - 6)
  const day = screen.getByRole('region', {
    name: `${past.getMonth() + 1}월 ${past.getDate()}일`,
  })

  expect(within(day).getByText('반복 대결 점수 회수')).toBeInTheDocument()
  expect(within(day).getByText('운영 조정 · 15:00')).toBeInTheDocument()
  expect(within(day).getByText('-40')).toBeInTheDocument()
  expect(within(day).getByText('-40 XP')).toBeInTheDocument()
})

test('분류 탭으로 내역을 거른다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '오늘의 문장' }))

  expect(screen.getAllByRole('listitem')).toHaveLength(1)
  expect(screen.getByText('오늘의 문장 퀴즈 완료')).toBeInTheDocument()
})

test('누적 XP와 오늘 얻은 XP를 보여준다', async () => {
  await renderPage()

  const summary = screen.getByRole('region', { name: '누적 XP' })
  expect(within(summary).getByText('2,340')).toBeInTheDocument()
  expect(within(summary).getByText('49 / 500')).toBeInTheDocument()
  expect(within(summary).getByRole('progressbar')).toHaveAttribute('aria-valuenow', '49')
  expect(within(summary).getByRole('progressbar')).toHaveAttribute('aria-valuemax', '500')
})
