import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { HomeData, Me } from '@/lib/types'
import HomePage from '@/pages/home/HomePage'

const me: Me = {
  userId: 'me-1',
  name: '한국',
  studentNumber: '2201',
  grade: 2,
  classNo: 2,
  number: 1,
  role: 'STUDENT',
  isAdmin: false,
  avatarId: 'avatar-1',
  representativeBadgeId: null,
  rankingPublic: true,
  rankingOnboarded: true,
  level: { level: 12, tier: '실버', totalXp: 2340, currentLevelXp: 140, nextLevelXp: 300 },
  teacherClasses: [],
}

const home: HomeData = {
  morning: {
    date: '2026-12-05',
    sentence: 'Small habits shape who we become.',
    translation: '작은 습관이 우리를 만든다.',
    completed: false,
  },
  review: { wrongCount: 12, graduatedToday: 0 },
  continueStudy: {
    packId: 'pack-1',
    packName: '수능 필수 영단어 Day 12',
    mode: 'TYPING',
    progress: 14,
    remaining: 10,
  },
  streak: { current: 4, todayDone: false },
  missions: [
    {
      missionId: 'mission-1',
      title: '대결 1회 참여',
      progress: 1,
      target: 1,
      status: 'CLAIMABLE',
    },
  ],
  myWeeklyRank: { rank: 23, change: 5, xp: 412 },
  recommendedPacks: [],
}

const claimMission = vi.fn(async () => ({
  xp: { earned: 15, blockedReason: null, todayTotal: 101 },
}))

vi.mock('@/lib/useAuth', () => ({
  useAuth: () => ({
    user: me,
    isLoading: false,
    isLoggedIn: true,
    login: vi.fn(),
    logout: vi.fn(),
  }),
}))

vi.mock('@/lib/services', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    homeApi: { get: () => Promise.resolve(home) },
    missionsApi: {
      list: () => Promise.resolve(home.missions),
      claim: (id: string) => claimMission(id),
    },
    usersApi: { me: () => Promise.resolve(me) },
  }
})

vi.mock('@/lib/auth', () => ({
  hasSession: () => true,
  markSignedIn: vi.fn(),
  clearSession: vi.fn(),
}))

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

const renderPage = async () => {
  queryClient.clear()
  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await screen.findByText(/한국님/)
  return view
}

test('홈 주요 CTA가 각 화면으로 이동하는 링크다', async () => {
  await renderPage()

  const links = screen.getAllByRole('link', { name: '학습하기' })
  expect(links.length).toBeGreaterThan(0)
  links.forEach((el) => expect(el).toHaveAttribute('href', '/word-packs'))
})

test('서버에서 받은 홈 정보를 보여준다', async () => {
  await renderPage()

  expect(screen.getAllByText(/한국님/).length).toBeGreaterThan(0)
})

test('미션 보상 받기를 누르면 서버에 보상 수령을 요청한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const claimButtons = await screen.findAllByRole('button', { name: /받기/ })
  await user.click(claimButtons[0])

  expect(claimMission).toHaveBeenCalledWith('mission-1')
})
