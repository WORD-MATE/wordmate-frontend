import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import App from '@/App'
import { AuthProvider } from '@/lib/AuthContext'
import { clearSession, markSignedIn } from '@/lib/session'

const me = {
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
}

const home = {
  morning: null,
  review: { wrongCount: 3, graduatedToday: 0 },
  continueStudy: null,
  streak: { current: 2, todayDone: false },
  missions: [],
  myWeeklyRank: null,
  recommendedPacks: [],
}

vi.mock('@/lib/services', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    usersApi: { me: () => Promise.resolve(me), avatars: () => Promise.resolve([]) },
    homeApi: { get: () => Promise.resolve(home) },
    missionsApi: { list: () => Promise.resolve([]), claim: vi.fn() },
    authApi: { logout: vi.fn(), loginCallback: vi.fn() },
  }
})

vi.mock('@/lib/auth', () => ({
  hasSession: () => {
    try {
      return window.localStorage.getItem('wordmate.signedIn') === '1'
    } catch {
      return false
    }
  },
  markSignedIn: () => window.localStorage.setItem('wordmate.signedIn', '1'),
  clearSession: () => window.localStorage.removeItem('wordmate.signedIn'),
}))

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
})

function renderApp(initialEntries: string[] = ['/']) {
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <AuthProvider>
          <App />
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  clearSession()
  queryClient.clear()
})

test('홈 경로에서 공통 레이아웃과 메인화면을 보여준다', async () => {
  markSignedIn()
  renderApp(['/'])

  expect(await screen.findByText(/한국님/)).toBeInTheDocument()
})

test('로그인 경로에서는 로그인 화면을 보여준다', () => {
  renderApp(['/login'])

  expect(screen.getByRole('button', { name: 'DataGSM으로 로그인' })).toBeInTheDocument()
})

test('로그인하지 않았으면 홈에서 로그인 화면으로 보낸다', () => {
  renderApp(['/'])

  expect(screen.getByRole('button', { name: 'DataGSM으로 로그인' })).toBeInTheDocument()
})

test('토큰이 지워지면 로그인 화면으로 보낸다', async () => {
  markSignedIn()
  renderApp(['/'])

  await screen.findByText(/한국님/)

  await act(async () => {
    clearSession()
  })

  expect(screen.getByRole('button', { name: 'DataGSM으로 로그인' })).toBeInTheDocument()
})
