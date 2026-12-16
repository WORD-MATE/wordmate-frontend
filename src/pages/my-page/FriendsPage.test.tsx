import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import FriendsPage from '@/pages/my-page/FriendsPage'

const user = (userId: string, name: string, classNo = 3) => ({
  userId,
  name,
  grade: 1,
  classNo,
  avatarId: 'avatar-1',
  tier: '골드',
})

type Store = {
  friends: { user: ReturnType<typeof user>; since: string }[]
  received: { requestId: string; user: ReturnType<typeof user>; createdAt: string }[]
  sent: { requestId: string; user: ReturnType<typeof user>; createdAt: string }[]
  blocks: { user: ReturnType<typeof user> }[]
}

let store: Store

const twoHoursAgo = () => new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()

const sendFriendRequest = vi.fn(async () => undefined)

vi.mock('@/api/social', () => ({
  getFriends: () => Promise.resolve(store.friends),
  getFriendRequests: () => Promise.resolve({ received: store.received, sent: store.sent }),
  getBlocks: () => Promise.resolve(store.blocks),
  acceptFriendRequest: (requestId: string) => {
    const request = store.received.find((item) => item.requestId === requestId)
    store.received = store.received.filter((item) => item.requestId !== requestId)
    if (request) store.friends = [...store.friends, { user: request.user, since: twoHoursAgo() }]
    return Promise.resolve(undefined)
  },
  cancelFriendRequest: (requestId: string) => {
    store.received = store.received.filter((item) => item.requestId !== requestId)
    store.sent = store.sent.filter((item) => item.requestId !== requestId)
    return Promise.resolve(undefined)
  },
  blockUser: (userId: string) => {
    const friend = store.friends.find((item) => item.user.userId === userId)
    store.friends = store.friends.filter((item) => item.user.userId !== userId)
    if (friend) store.blocks = [...store.blocks, { user: friend.user }]
    return Promise.resolve(undefined)
  },
  unblockUser: (userId: string) => {
    store.blocks = store.blocks.filter((item) => item.user.userId !== userId)
    return Promise.resolve(undefined)
  },
  sendFriendRequest: (...args: unknown[]) => sendFriendRequest(...(args as [])),
}))

vi.mock('@/api/users', () => ({
  searchUsers: () => Promise.resolve({ items: [user('u-9', '한지우')], nextCursor: null }),
}))

beforeEach(() => {
  sendFriendRequest.mockClear()
  store = {
    friends: [
      { user: user('f-1', '조성목'), since: twoHoursAgo() },
      { user: user('f-2', '박지호'), since: twoHoursAgo() },
    ],
    received: [{ requestId: 'r-1', user: user('u-1', '한지우'), createdAt: twoHoursAgo() }],
    sent: [{ requestId: 's-1', user: user('u-2', '정다은'), createdAt: twoHoursAgo() }],
    blocks: [{ user: user('b-1', '강태윤') }],
  }
})

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <FriendsPage />
    </MemoryRouter>,
  )

  await screen.findByRole('radio', { name: '친구 2' })
  return view
}

test('서버에서 받은 친구 목록과 탭을 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('radio', { name: '친구 2' })).toBeChecked()
  expect(screen.getByRole('radio', { name: '받은 요청 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '보낸 요청 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '차단 1' })).toBeInTheDocument()

  const list = screen.getByRole('list', { name: '친구 목록' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(2)
  expect(within(list).getByText('조성목')).toBeInTheDocument()
  expect(within(list).getAllByText('1학년 3반 · 골드')).toHaveLength(2)
  expect(within(list).getByRole('link', { name: /조성목/ })).toHaveAttribute(
    'href',
    '/my-page/friends/f-1',
  )
})

test('받은 요청을 수락하면 친구가 된다', async () => {
  const actor = userEvent.setup()
  await renderPage()

  await actor.click(screen.getByRole('radio', { name: '받은 요청 1' }))

  const list = screen.getByRole('list', { name: '받은 요청' })
  expect(within(list).getByText('1학년 3반 · 2시간 전 요청')).toBeInTheDocument()

  await actor.click(within(list).getByRole('button', { name: '수락' }))

  expect(await screen.findByRole('radio', { name: '친구 3' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '받은 요청 0' })).toBeInTheDocument()
})

test('보낸 요청을 취소하고 차단을 해제할 수 있다', async () => {
  const actor = userEvent.setup()
  await renderPage()

  await actor.click(screen.getByRole('radio', { name: '보낸 요청 1' }))
  expect(screen.getByText('1학년 3반 · 수락 기다리는 중')).toBeInTheDocument()
  await actor.click(screen.getByRole('button', { name: '요청 취소' }))
  expect(await screen.findByText('보낸 친구 요청이 없어요.')).toBeInTheDocument()

  await actor.click(screen.getByRole('radio', { name: '차단 1' }))
  await actor.click(screen.getByRole('button', { name: '차단 해제' }))
  expect(await screen.findByText('차단한 사람이 없어요.')).toBeInTheDocument()
})

test('친구 버튼을 누르면 차단 모달을 거쳐 차단한다', async () => {
  const actor = userEvent.setup()
  await renderPage()

  const list = screen.getByRole('list', { name: '친구 목록' })
  await actor.click(within(list).getByRole('button', { name: '조성목 차단하기' }))

  const dialog = screen.getByRole('dialog')
  expect(
    within(dialog).getByRole('heading', { name: '조성목님을 차단할까요?' }),
  ).toBeInTheDocument()

  await actor.click(within(dialog).getByRole('button', { name: '차단' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(await screen.findByRole('radio', { name: '친구 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '차단 2' })).toBeInTheDocument()
})

test('친구를 검색해 요청을 보낼 수 있다', async () => {
  const actor = userEvent.setup()
  await renderPage()

  await actor.type(
    screen.getByRole('searchbox', { name: '이름 또는 학번으로 친구 찾기' }),
    '한지우',
  )

  const results = await screen.findByRole('list', { name: '찾은 사용자' })
  await actor.click(within(results).getByRole('button', { name: '친구 요청' }))

  expect(sendFriendRequest).toHaveBeenCalledWith('u-9')
})
