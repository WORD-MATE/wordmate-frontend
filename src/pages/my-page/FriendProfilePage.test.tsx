import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import FriendProfilePage from '@/pages/my-page/FriendProfilePage'
import { paths } from '@/routes/paths'

const renderPage = (friendId = 'f-1') =>
  render(
    <MemoryRouter initialEntries={[`/my-page/friends/${friendId}`]}>
      <Routes>
        <Route path={paths.friendProfile} element={<FriendProfilePage />} />
      </Routes>
    </MemoryRouter>,
  )

test('프로필과 업적, 이번 주 랭킹을 보여준다', () => {
  renderPage()

  const profile = screen.getByRole('region', { name: '프로필' })
  expect(within(profile).getByRole('heading', { name: /조성목/ })).toBeInTheDocument()
  expect(within(profile).getAllByText('친구')).toHaveLength(2)
  expect(within(profile).queryByRole('button', { name: '친구' })).not.toBeInTheDocument()
  expect(within(profile).getByText('1학년 3반 · Lv.23 골드')).toBeInTheDocument()
  expect(within(profile).getByText('9월 월간 금')).toBeInTheDocument()

  const achievements = screen.getByRole('region', { name: '업적' })
  expect(within(achievements).getByRole('heading', { name: '업적 9' })).toBeInTheDocument()
  expect(within(achievements).getAllByRole('listitem')).toHaveLength(9)

  const ranking = screen.getByRole('region', { name: '이번 주 랭킹' })
  expect(within(ranking).getByText('2위')).toBeInTheDocument()
  expect(within(ranking).getByText('1,732')).toBeInTheDocument()
})

test('차단하면 업적과 랭킹이 가려지고 안내가 뜬다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '조성목 차단하기' }))

  const dialog = screen.getByRole('dialog')
  expect(
    within(dialog).getByRole('heading', { name: '조성목님을 차단할까요?' }),
  ).toBeInTheDocument()
  await user.click(within(dialog).getByRole('button', { name: '차단' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(
    screen.getByText('차단한 사용자예요. 차단을 풀면 프로필과 업적을 다시 볼 수 있어요.'),
  ).toBeInTheDocument()
  expect(screen.queryByRole('region', { name: '업적' })).not.toBeInTheDocument()
  expect(screen.queryByRole('region', { name: '이번 주 랭킹' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '차단 해제' })).toBeInTheDocument()
})

test('차단을 풀면 원래 화면으로 돌아온다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '조성목 차단하기' }))
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: '차단' }))
  await user.click(screen.getByRole('button', { name: '차단 해제' }))

  expect(screen.getByRole('region', { name: '업적' })).toBeInTheDocument()
  expect(screen.getByRole('region', { name: '이번 주 랭킹' })).toBeInTheDocument()
})

test('신고하면 버튼이 신고함으로 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '신고' }))

  const dialog = screen.getByRole('dialog')
  expect(
    within(dialog).getByRole('heading', { name: '조성목님을 신고할까요?' }),
  ).toBeInTheDocument()

  await user.click(within(dialog).getByRole('radio', { name: /부정 행위/ }))
  await user.click(within(dialog).getByRole('button', { name: '신고하기' }))

  const reported = screen.getByRole('button', { name: '신고함' })
  expect(reported).toBeDisabled()
})

test('없는 프로필이면 안내를 보여준다', () => {
  renderPage('f-999')

  expect(screen.getByRole('heading', { name: '프로필을 찾을 수 없어요' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '친구 목록으로' })).toHaveAttribute(
    'href',
    '/my-page/friends',
  )
})
