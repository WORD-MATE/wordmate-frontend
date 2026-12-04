import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import MyPage from '@/pages/my-page/MyPage'
import { resetFeaturedBadgeId } from '@/pages/my-page/featuredBadgeStore'

beforeEach(() => {
  resetFeaturedBadgeId()
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <MyPage />
    </MemoryRouter>,
  )

test('프로필과 레벨 진행을 보여준다', () => {
  renderPage()

  const profile = screen.getByRole('region', { name: '내 프로필' })
  expect(within(profile).getByRole('heading', { name: '한국' })).toBeInTheDocument()
  expect(within(profile).getByText('2학년 2반 15번')).toBeInTheDocument()
  expect(within(profile).getByText('Lv.12')).toBeInTheDocument()
  expect(within(profile).getByText('누적 2,340 XP')).toBeInTheDocument()
  expect(within(profile).getByText('다음 레벨까지 160 XP')).toBeInTheDocument()
  expect(within(profile).getByRole('progressbar', { name: '레벨 진행률' })).toHaveAttribute(
    'aria-valuenow',
    '58',
  )
})

test('메뉴 항목과 링크를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('link', { name: /친구/ })).toHaveAttribute('href', '/my-page/friends')
  expect(screen.getByRole('link', { name: /업적/ })).toHaveTextContent('6/11')
  expect(screen.getByRole('link', { name: /로그인 기기 관리/ })).toHaveTextContent('2대')
  expect(screen.getByRole('link', { name: /약관 · 개인정보처리방침/ })).toHaveAttribute(
    'href',
    '/my-page/terms',
  )
})

test('랭킹 배지를 누르면 대표 배지가 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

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
  renderPage()

  const rankingPublic = screen.getByRole('checkbox', { name: '랭킹 공개' })
  expect(rankingPublic).toBeChecked()
  await user.click(rankingPublic)
  expect(rankingPublic).not.toBeChecked()

  const theme = screen.getByRole('radiogroup', { name: '화면 모드' })
  expect(within(theme).getByRole('radio', { name: '라이트' })).toBeChecked()
  await user.click(within(theme).getByRole('radio', { name: '다크' }))
  expect(within(theme).getByRole('radio', { name: '다크' })).toBeChecked()
})

test('로그아웃을 누르면 확인 모달이 뜬다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '로그아웃' }))

  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByRole('heading', { name: '로그아웃할까요?' })).toBeInTheDocument()
  expect(within(dialog).getByText('학습 기록은 그대로 남아 있어요.')).toBeInTheDocument()

  await user.click(within(dialog).getByRole('button', { name: '취소' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('회원 탈퇴 모달은 되돌릴 수 없다고 알려준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '회원 탈퇴' }))

  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByRole('heading', { name: '정말 탈퇴할까요?' })).toBeInTheDocument()
  expect(within(dialog).getByText(/되돌릴 수 없어요/)).toBeInTheDocument()
  expect(within(dialog).getByRole('button', { name: '탈퇴하기' })).toBeInTheDocument()

  await user.keyboard('{Escape}')

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})
