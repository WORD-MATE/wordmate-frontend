import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import FriendsPage from '@/pages/my-page/FriendsPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <FriendsPage />
    </MemoryRouter>,
  )

test('친구 목록과 탭을 보여준다', () => {
  renderPage()

  expect(screen.getByRole('radio', { name: '친구 5' })).toBeChecked()
  expect(screen.getByRole('radio', { name: '받은 요청 2' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '보낸 요청 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '차단 1' })).toBeInTheDocument()

  const list = screen.getByRole('list', { name: '친구 목록' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(5)
  expect(within(list).getByText('조성목')).toBeInTheDocument()
  expect(within(list).getByText('1학년 3반 · Lv.23 골드')).toBeInTheDocument()
})

test('받은 요청을 수락하면 친구가 된다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '받은 요청 2' }))

  const list = screen.getByRole('list', { name: '받은 요청' })
  expect(within(list).getByText('1학년 3반 · 2시간 전 요청')).toBeInTheDocument()

  await user.click(within(list).getAllByRole('button', { name: '수락' })[0])

  expect(screen.getByRole('radio', { name: '받은 요청 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '친구 6' })).toBeInTheDocument()
})

test('받은 요청을 거절하면 목록에서 사라진다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '받은 요청 2' }))
  await user.click(screen.getAllByRole('button', { name: '거절' })[0])

  expect(screen.getByRole('radio', { name: '받은 요청 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '친구 5' })).toBeInTheDocument()
})

test('보낸 요청과 차단 목록을 관리할 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '보낸 요청 1' }))
  expect(screen.getByText('1학년 3반 · 수락 기다리는 중')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: '요청 취소' }))
  expect(screen.getByText('보낸 친구 요청이 없어요.')).toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: '차단 1' }))
  await user.click(screen.getByRole('button', { name: '차단 해제' }))
  expect(screen.getByText('차단한 사람이 없어요.')).toBeInTheDocument()
})

test('친구 버튼을 누르면 차단 모달이 뜬다', async () => {
  const user = userEvent.setup()
  renderPage()

  const list = screen.getByRole('list', { name: '친구 목록' })
  await user.click(within(list).getByRole('button', { name: '조성목 차단하기' }))

  const dialog = screen.getByRole('dialog')
  expect(
    within(dialog).getByRole('heading', { name: '조성목님을 차단할까요?' }),
  ).toBeInTheDocument()

  await user.click(within(dialog).getByRole('button', { name: '차단' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '친구 4' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '차단 2' })).toBeInTheDocument()
})

test('친구 찾기 입력에 글자를 적을 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  const input = screen.getByRole('searchbox', { name: '이름 또는 학번으로 친구 찾기' })
  await user.type(input, '2201')

  expect(input).toHaveValue('2201')
})

test('프로필이 있는 친구만 프로필로 연결한다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(screen.getByRole('link', { name: /조성목/ })).toHaveAttribute(
    'href',
    '/my-page/friends/f-1',
  )

  await user.click(screen.getByRole('radio', { name: '받은 요청 2' }))
  await user.click(screen.getAllByRole('button', { name: '수락' })[0])
  await user.click(screen.getByRole('radio', { name: '친구 6' }))

  const list = screen.getByRole('list', { name: '친구 목록' })
  expect(within(list).getByText('한지우')).toBeInTheDocument()
  expect(within(list).queryByRole('link', { name: /한지우/ })).not.toBeInTheDocument()
})

test('친구 버튼은 누구를 차단하는지 이름으로 알려준다', () => {
  renderPage()

  const list = screen.getByRole('list', { name: '친구 목록' })
  expect(within(list).getByRole('button', { name: '조성목 차단하기' })).toBeInTheDocument()
  expect(within(list).getByRole('button', { name: '박지호 차단하기' })).toBeInTheDocument()
  expect(within(list).queryByRole('button', { name: '친구' })).not.toBeInTheDocument()
})
