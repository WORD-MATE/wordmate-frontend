import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import FriendProfilePage from '@/pages/my-page/FriendProfilePage'
import { paths } from '@/routes/paths'

let isBlocked = false

const blockUser = vi.fn(async () => {
  isBlocked = true
})
const unblockUser = vi.fn(async () => {
  isBlocked = false
})
const reportUser = vi.fn(async () => ({ reportId: 'report-1' }))

vi.mock('@/api/users', () => ({
  getUserProfile: () =>
    Promise.resolve({
      user: {
        userId: 'f-1',
        name: '조성목',
        grade: 1,
        classNo: 3,
        avatarId: 'avatar-1',
        tier: '골드',
      },
      isMe: false,
      isPublic: true,
      level: 23,
      tier: '골드',
      representativeBadge: { badgeId: 'b-1', name: '9월 월간 금', imageUrl: '' },
      relation: { isFriend: true, friendRequest: null, isBlocked },
    }),
}))

vi.mock('@/api/social', () => ({
  getBadges: () =>
    Promise.resolve([
      {
        badgeId: 'a-1',
        type: 'ACHIEVEMENT',
        name: '7일 연속 학습',
        description: '',
        condition: '학습',
        imageUrl: '',
        earned: true,
        earnedAt: '2026-11-07T00:00:00Z',
      },
      {
        badgeId: 'a-2',
        type: 'ACHIEVEMENT',
        name: '첫 승리',
        description: '',
        condition: '대결',
        imageUrl: '',
        earned: false,
        earnedAt: null,
      },
    ]),
  blockUser: () => blockUser(),
  unblockUser: () => unblockUser(),
  reportUser: (...args: unknown[]) => reportUser(...(args as [])),
}))

beforeEach(() => {
  isBlocked = false
  blockUser.mockClear()
  unblockUser.mockClear()
  reportUser.mockClear()
})

const renderPage = async () => {
  const view = render(
    <MemoryRouter initialEntries={['/my-page/friends/f-1']}>
      <Routes>
        <Route path={paths.friendProfile} element={<FriendProfilePage />} />
      </Routes>
    </MemoryRouter>,
  )

  await screen.findByRole('heading', { name: /조성목/ })
  return view
}

test('서버에서 받은 프로필과 받은 업적을 보여준다', async () => {
  await renderPage()

  const profile = screen.getByRole('region', { name: '프로필' })
  expect(within(profile).getByText('1학년 3반 · Lv.23 · 골드')).toBeInTheDocument()
  expect(within(profile).getByText('9월 월간 금')).toBeInTheDocument()

  const achievements = screen.getByRole('region', { name: '업적' })
  expect(within(achievements).getByRole('heading', { name: '업적 1' })).toBeInTheDocument()
  expect(within(achievements).getByText('7일 연속 학습')).toBeInTheDocument()
  expect(within(achievements).queryByText('첫 승리')).not.toBeInTheDocument()
})

test('차단을 확인하면 서버에 차단을 요청한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '조성목 차단하기' }))

  const dialog = screen.getByRole('dialog')
  await user.click(within(dialog).getByRole('button', { name: '차단' }))

  expect(blockUser).toHaveBeenCalledTimes(1)
  expect(await screen.findByText(/차단한 사용자예요/)).toBeInTheDocument()
})

test('신고하면 서버에 신고 사유를 보낸다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '신고' }))

  const dialog = screen.getByRole('dialog')
  await user.click(within(dialog).getByText('불쾌한 리액션'))
  await user.click(within(dialog).getByRole('button', { name: '신고하기' }))

  expect(reportUser).toHaveBeenCalledWith({
    targetId: 'f-1',
    reason: 'OFFENSIVE_REACTION',
    detail: undefined,
  })
  expect(await screen.findByRole('button', { name: '신고함' })).toBeInTheDocument()
})
