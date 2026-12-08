import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import HomePage from '@/pages/home/HomePage'

const home = {
  morning: {
    date: '2026-12-05',
    sentence: 'Small habits shape who we become.',
    translation: '작은 습관이 우리를 만든다.',
    keywords: ['habit'],
    completed: false,
    isFallback: false,
  },
  review: { dueCount: 12 },
  continueStudy: {
    sessionId: 'session-1',
    source: 'PACK' as const,
    packId: 'pack-1',
    packName: '수능 필수 영단어 Day 12',
    answered: 14,
    total: 24,
  },
  streak: { current: 4, best: 12, todayDone: false },
  missions: [],
  myWeeklyRank: { rank: 23, topPercent: 18, xp: 412, change: 5 },
  recommendedPacks: [
    {
      packId: 'pack-9',
      type: 'DEFAULT' as const,
      name: '중간고사 대비',
      description: '기본 단어팩',
      categoryId: null,
      wordCount: 40,
      progress: { studied: 0, total: 40 },
      lastStudiedAt: null,
      shared: false,
    },
  ],
}

const me = {
  userId: 'me-1',
  name: '한국',
  studentNumber: '2201',
  grade: 2,
  classNo: 2,
  number: 1,
  role: 'STUDENT' as const,
  isAdmin: false,
  avatarId: 'avatar-1',
  representativeBadgeId: null,
  rankingPublic: true,
  rankingOnboarded: true,
  level: { level: 12, tier: '실버', totalXp: 2340, currentLevelXp: 140, nextLevelXp: 300 },
  teacherClasses: [],
}

const claimMission = vi.fn(async () => ({
  xp: { earned: 15, blockedReason: null, todayTotal: 101 },
}))

vi.mock('@/api/home', () => ({ getHome: () => Promise.resolve(home) }))

vi.mock('@/api/study', () => ({
  getStudySession: () =>
    Promise.resolve({
      sessionId: 'session-1',
      mode: 'TYPING',
      pack: { packId: 'pack-1', name: '수능 필수 영단어 Day 12' },
    }),
}))

vi.mock('@/api/users', () => ({
  getMe: () => Promise.resolve(me),
  getXpHistory: () => Promise.resolve({ items: [], nextCursor: null }),
  getRecentXpHistory: () => Promise.resolve([]),
}))

vi.mock('@/api/wrongNotes', () => ({
  getWrongNotes: () => Promise.resolve({ items: [{ wrongNoteId: 'w1' }], nextCursor: null }),
}))

vi.mock('@/api/missions', () => ({
  getMissions: () =>
    Promise.resolve({
      daily: [
        {
          missionId: 'mission-1',
          period: 'DAILY',
          title: '대결 1회 참여',
          progress: 1,
          target: 1,
          rewardXp: 15,
          status: 'CLAIMABLE',
          expiresAt: '2026-12-06T00:00:00Z',
        },
      ],
      weekly: [],
    }),
  claimMission: (...args: unknown[]) => claimMission(...(args as [])),
}))

vi.mock('@/api/ranking', () => ({
  getRanking: () =>
    Promise.resolve({
      items: [
        {
          rank: 1,
          user: {
            userId: 'other-1',
            name: '양지우',
            grade: 2,
            classNo: 1,
            avatarId: 'a',
            tier: '골드',
          },
          xp: 450,
        },
      ],
      nextCursor: null,
      available: true,
      updatedAt: null,
    }),
}))

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  )

  await screen.findAllByRole('link', { name: '학습하기' })
  return view
}

const expectLinksTo = (name: string | RegExp, href: string) => {
  const links = screen.getAllByRole('link', { name })

  expect(links.length).toBeGreaterThan(0)
  links.forEach((element) => expect(element).toHaveAttribute('href', href))
}

test('홈 주요 CTA가 각 화면으로 이동하는 링크다', async () => {
  await renderPage()

  expectLinksTo('학습하기', '/word-packs')
  expectLinksTo('대결하기', '/battle')
  expectLinksTo('퀴즈 풀기', '/today-sentence/quiz')
  expectLinksTo('전체 랭킹', '/ranking')
  expectLinksTo('전체 단어팩', '/word-packs')
})

test('오늘 할 일 카드가 복습과 오답노트로 이동한다', async () => {
  await renderPage()

  expectLinksTo(/오늘의 복습/, '/word-packs/pack-9/study')
  expectLinksTo(/오답노트/, '/wrong-notes')
})

function LocationProbe() {
  const location = useLocation()

  return <p data-testid="location">{`${location.pathname}${location.search}`}</p>
}

test('이어서 학습 카드가 서버가 준 세션으로 이어서 학습한다', async () => {
  const user = userEvent.setup()
  render(
    <MemoryRouter>
      <HomePage />
      <LocationProbe />
    </MemoryRouter>,
  )
  await screen.findAllByRole('link', { name: '학습하기' })

  const cards = await screen.findAllByRole('button', { name: /수능 필수 영단어 Day 12/ })
  await user.click(cards[0])

  expect(await screen.findByTestId('location')).toHaveTextContent(
    '/word-packs/pack-1/study/typing?session=session-1',
  )
})

test('서버에서 받은 홈 정보를 보여준다', async () => {
  await renderPage()

  expect(screen.getAllByRole('heading', { name: /한국님, 오늘도/ }).length).toBeGreaterThan(0)
  expect(screen.getAllByText('Small habits shape who we become.').length).toBeGreaterThan(0)
  expect(screen.getAllByText('23위').length).toBeGreaterThan(0)
  expect(screen.getAllByText(/오늘의 복습/).length).toBeGreaterThan(0)
})

test('미션 보상 받기를 누르면 서버에 보상 수령을 요청한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const claimButtons = await screen.findAllByRole('button', { name: /받기/ })
  await user.click(claimButtons[0])

  expect(claimMission).toHaveBeenCalledWith('mission-1')
})
