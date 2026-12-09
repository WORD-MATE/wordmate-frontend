import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'
import { clearTokens, setTokens } from '@/lib/authTokens'

vi.mock('@/api/home', () => ({
  getHome: () =>
    Promise.resolve({
      morning: null,
      review: { dueCount: 3 },
      continueStudy: null,
      streak: { current: 2, best: 5, todayDone: false },
      missions: [],
      myWeeklyRank: null,
      recommendedPacks: [
        {
          packId: 'pack-1',
          type: 'DEFAULT',
          name: '중간고사 대비',
          description: '기본 단어팩',
          categoryId: null,
          wordCount: 40,
          progress: { studied: 0, total: 40 },
          lastStudiedAt: null,
          shared: false,
        },
      ],
    }),
}))

vi.mock('@/api/users', () => ({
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
  getXpHistory: () => Promise.resolve({ items: [], nextCursor: null }),
  getRecentXpHistory: () => Promise.resolve([]),
}))

vi.mock('@/api/wrongNotes', () => ({
  getWrongNotes: () => Promise.resolve({ items: [], nextCursor: null }),
}))

vi.mock('@/api/notifications', () => ({
  getNotifications: () => Promise.resolve({ items: [], nextCursor: null }),
  readAllNotifications: () => Promise.resolve(undefined),
  readNotification: () => Promise.resolve(undefined),
}))

vi.mock('@/api/missions', () => ({
  getMissions: () => Promise.resolve({ daily: [], weekly: [] }),
  claimMission: () => Promise.resolve({ xp: { earned: 0, blockedReason: null, todayTotal: 0 } }),
}))

vi.mock('@/api/ranking', () => ({
  getRanking: () =>
    Promise.resolve({ items: [], nextCursor: null, available: true, updatedAt: null }),
}))

beforeEach(() => {
  clearTokens()
})

test('홈 경로에서 공통 레이아웃과 메인화면을 보여준다', async () => {
  setTokens({ accessToken: 'token-1', refreshToken: 'refresh-1' })
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )

  expect(screen.getByRole('navigation', { name: '주요 메뉴' })).toBeInTheDocument()
  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('한국님, 오늘도')
  expect(screen.getAllByRole('heading', { name: '오늘 할 일' })).toHaveLength(2)
  expect(screen.getAllByRole('heading', { name: '이어서 학습' })).toHaveLength(2)
  expect(screen.getAllByRole('heading', { name: '일일 미션' })).toHaveLength(2)
})

test('로그인 경로에서는 공통 헤더를 보여주지 않는다', () => {
  render(
    <MemoryRouter initialEntries={['/login']}>
      <App />
    </MemoryRouter>,
  )

  expect(screen.queryByRole('navigation', { name: '주요 메뉴' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'DataGSM으로 로그인' })).toBeInTheDocument()
})

test('로그인하지 않았으면 홈에서 로그인 화면으로 보낸다', () => {
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )

  expect(screen.queryByRole('navigation', { name: '주요 메뉴' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'DataGSM으로 로그인' })).toBeInTheDocument()
})

test('토큰이 지워지면 로그인 화면으로 보낸다', async () => {
  setTokens({ accessToken: 'token-1', refreshToken: 'refresh-1' })
  render(
    <MemoryRouter initialEntries={['/']}>
      <App />
    </MemoryRouter>,
  )

  expect(screen.getByRole('navigation', { name: '주요 메뉴' })).toBeInTheDocument()

  await act(async () => {
    clearTokens()
  })

  expect(screen.queryByRole('navigation', { name: '주요 메뉴' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'DataGSM으로 로그인' })).toBeInTheDocument()
})
