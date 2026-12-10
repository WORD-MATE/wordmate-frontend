import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MyPage from '@/pages/my-page/MyPage'
import { resetFeaturedBadgeId } from '@/pages/my-page/featuredBadgeStore'

beforeEach(() => {
  resetFeaturedBadgeId()
})

const me = {
  userId: 'me-1',
  name: '한국',
  studentNumber: '2215',
  grade: 2,
  classNo: 2,
  number: 15,
  role: 'STUDENT' as const,
  isAdmin: false,
  avatarId: 'avatar-1',
  representativeBadgeId: null,
  rankingPublic: true,
  rankingOnboarded: true,
  level: { level: 12, tier: '실버', totalXp: 2340, currentLevelXp: 140, nextLevelXp: 240 },
  teacherClasses: [],
}

const updatePrivacy = vi.fn(async (rankingPublic: boolean) => ({
  rankingPublic,
  rankingOnboarded: true,
}))

vi.mock('@/api/users', () => ({
  getMe: () => Promise.resolve(me),
  updatePrivacy: (...args: unknown[]) => updatePrivacy(...(args as [boolean])),
  withdraw: () => Promise.resolve(undefined),
  getAvatars: () => Promise.resolve([]),
  updateProfile: () => Promise.resolve(me),
}))

vi.mock('@/api/auth', () => ({ logout: () => Promise.resolve(undefined) }))

vi.mock('@/api/stats', () => ({
  getStreak: () => Promise.resolve({ current: 7, best: 12, todayDone: true }),
}))

vi.mock('@/api/ranking', () => ({
  getMyRank: () =>
    Promise.resolve({
      rank: 23,
      topPercent: 18,
      xp: 412,
      gapToNext: 10,
      change: 5,
      rankingPublic: true,
    }),
}))

vi.mock('@/api/battles', () => ({
  getBattleHistory: () =>
    Promise.resolve({
      items: [
        {
          battleId: 'b-1',
          finishedAt: new Date().toISOString(),
          packName: '수능',
          participantCount: 4,
          rank: 1,
          score: 10,
          outcome: 'WIN',
        },
      ],
      nextCursor: null,
      summary: { total: 1, winRate: 1, avgAccuracy: 0.8 },
    }),
}))

vi.mock('@/api/social', () => ({
  getFriendRequests: () =>
    Promise.resolve({
      received: [
        {
          requestId: 'r-1',
          user: { userId: 'u-1', name: '한지우', grade: 1, classNo: 3, avatarId: 'a', tier: null },
          createdAt: new Date().toISOString(),
        },
        {
          requestId: 'r-2',
          user: { userId: 'u-2', name: '오민석', grade: 1, classNo: 3, avatarId: 'a', tier: null },
          createdAt: new Date().toISOString(),
        },
      ],
      sent: [],
    }),
  getBadges: () =>
    Promise.resolve([
      {
        badgeId: 'a-1',
        type: 'ACHIEVEMENT',
        name: '7일 연속',
        description: '',
        condition: '',
        imageUrl: '',
        earned: true,
        earnedAt: new Date().toISOString(),
      },
      {
        badgeId: 'a-2',
        type: 'ACHIEVEMENT',
        name: '첫 승리',
        description: '',
        condition: '',
        imageUrl: '',
        earned: false,
        earnedAt: null,
      },
      {
        badgeId: 's-1',
        type: 'SEASON',
        name: '주간 동',
        description: '',
        condition: '',
        imageUrl: '',
        earned: true,
        earnedAt: new Date().toISOString(),
      },
    ]),
}))

vi.mock('@/api/devices', () => ({
  getDevices: () =>
    Promise.resolve([
      {
        deviceId: 'd-1',
        platform: 'WEB',
        deviceName: null,
        lastActiveAt: new Date().toISOString(),
        current: true,
      },
      {
        deviceId: 'd-2',
        platform: 'IOS',
        deviceName: null,
        lastActiveAt: new Date().toISOString(),
        current: false,
      },
    ]),
}))

vi.mock('@/api/support', () => ({
  getNotices: () =>
    Promise.resolve({
      items: [
        {
          noticeId: 'n-1',
          title: '공지',
          pinned: false,
          read: false,
          createdAt: new Date().toISOString(),
        },
      ],
      nextCursor: null,
    }),
}))

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <MyPage />
    </MemoryRouter>,
  )

  await screen.findByRole('heading', { name: '한국' })
  return view
}

test('프로필과 레벨 진행을 보여준다', async () => {
  await renderPage()

  const profile = screen.getByRole('region', { name: '내 프로필' })
  expect(within(profile).getByRole('heading', { name: '한국' })).toBeInTheDocument()
  expect(within(profile).getByText('2학년 2반 15번')).toBeInTheDocument()
  expect(within(profile).getByText('Lv.12')).toBeInTheDocument()
  expect(within(profile).getByText('누적 2,340 XP')).toBeInTheDocument()
  expect(within(profile).getByText('다음 레벨까지 100 XP')).toBeInTheDocument()
  expect(within(profile).getByRole('progressbar', { name: '레벨 진행률' })).toHaveAttribute(
    'aria-valuenow',
    '58',
  )
})

test('메뉴 항목과 링크를 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('link', { name: /친구/ })).toHaveAttribute('href', '/my-page/friends')
  expect(screen.getByRole('link', { name: /업적/ })).toHaveTextContent('1/2')
  expect(screen.getByRole('link', { name: /로그인 기기 관리/ })).toHaveTextContent('2대')
  expect(screen.getByRole('link', { name: /약관 · 개인정보처리방침/ })).toHaveAttribute(
    'href',
    '/my-page/terms',
  )
})

test('랭킹 배지를 누르면 대표 배지가 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const badges = screen.getByRole('region', { name: '랭킹 배지' })
  expect(within(badges).getByRole('heading', { name: '랭킹 배지 10' })).toBeInTheDocument()

  const first = within(badges).getByRole('button', { name: /10월 5주차 주간 상위 10%/ })
  const second = within(badges).getByRole('button', { name: /10월 3주차 주간 동/ })
  expect(first).toHaveAttribute('aria-pressed', 'false')
  expect(within(badges).queryByText('대표 배지')).not.toBeInTheDocument()

  await user.click(second)

  expect(second).toHaveAttribute('aria-pressed', 'true')
  expect(first).toHaveAttribute('aria-pressed', 'false')
  expect(within(second).getByText('대표 배지')).toBeInTheDocument()
})

test('설정 토글과 화면 모드를 바꿀 수 있다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const rankingPublic = screen.getByRole('checkbox', { name: '랭킹 공개' })
  expect(rankingPublic).toBeChecked()
  await user.click(rankingPublic)
  expect(updatePrivacy).toHaveBeenCalledWith(false)

  const theme = screen.getByRole('radiogroup', { name: '화면 모드' })
  expect(within(theme).getByRole('radio', { name: '라이트' })).toBeChecked()
  await user.click(within(theme).getByRole('radio', { name: '다크' }))
  expect(within(theme).getByRole('radio', { name: '다크' })).toBeChecked()
})

test('로그아웃을 누르면 확인 모달이 뜬다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '로그아웃' }))

  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByRole('heading', { name: '로그아웃할까요?' })).toBeInTheDocument()
  expect(within(dialog).getByText('학습 기록은 그대로 남아 있어요.')).toBeInTheDocument()

  await user.click(within(dialog).getByRole('button', { name: '취소' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('회원 탈퇴 모달은 되돌릴 수 없다고 알려준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '회원 탈퇴' }))

  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByRole('heading', { name: '정말 탈퇴할까요?' })).toBeInTheDocument()
  expect(within(dialog).getByText(/되돌릴 수 없어요/)).toBeInTheDocument()
  expect(within(dialog).getByRole('button', { name: '탈퇴하기' })).toBeInTheDocument()

  await user.keyboard('{Escape}')

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
