import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'
import AdminUserDetailPage from '@/pages/admin/AdminUserDetailPage'
import { adminUserDetailPath, paths } from '@/routes/paths'

const renderPage = (userId: string) =>
  render(
    <AdminToastProvider>
      <MemoryRouter initialEntries={[adminUserDetailPath(userId)]}>
        <Routes>
          <Route path={paths.adminUserDetail} element={<AdminUserDetailPage />} />
        </Routes>
      </MemoryRouter>
    </AdminToastProvider>,
  )

test('학생의 학번·소속과 학습 지표를 보여준다', () => {
  renderPage('u1')

  expect(screen.getByRole('heading', { level: 1, name: '한국' })).toBeInTheDocument()
  expect(screen.getByText(/학번 1101 · 1학년 1반 1번/)).toBeInTheDocument()
  expect(screen.getByRole('region', { name: '학습·대결' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '사용자 관리' })).toHaveAttribute('href', '/admin/users')
})

test('XP 조정은 사유가 있어야 하고 0 아래로 내려갈 수 없다', async () => {
  const user = userEvent.setup()
  renderPage('u1')

  const apply = screen.getByRole('button', { name: '조정 적용' })
  await user.type(screen.getByLabelText('증감'), '-9999')
  await user.type(screen.getByLabelText('사유'), '오류 보정')
  expect(screen.getByText('조정 후 XP는 0보다 작을 수 없어요')).toBeInTheDocument()
  expect(apply).toBeDisabled()

  await user.clear(screen.getByLabelText('증감'))
  await user.type(screen.getByLabelText('증감'), '-120')
  expect(apply).toBeEnabled()

  await user.click(apply)
  expect(screen.getByRole('status')).toHaveTextContent('XP -120 조정했어요')
  expect(screen.getByLabelText('증감')).toHaveValue('')
})

test('사유를 적어야 이용 정지할 수 있다', async () => {
  const user = userEvent.setup()
  renderPage('u1')

  await user.click(screen.getByRole('button', { name: '이용 정지' }))
  const dialog = screen.getByRole('dialog', { name: '한국 이용 정지' })
  expect(screen.getByRole('button', { name: '정지하기' })).toBeDisabled()

  await user.click(screen.getByRole('radio', { name: '30일' }))
  await user.type(screen.getByLabelText('사유 (사용자에게 안내돼요)'), '부정 행위')
  await user.click(screen.getByRole('button', { name: '정지하기' }))

  expect(dialog).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('30일 이용 정지했어요')
  expect(screen.getByRole('button', { name: '정지 해제' })).toBeInTheDocument()
})

test('교사는 담당 반을 고칠 수 있다', async () => {
  const user = userEvent.setup()
  renderPage('t-1')

  expect(screen.queryByRole('region', { name: 'XP 조정' })).not.toBeInTheDocument()
  const classButton = screen.getByRole('button', { name: '1학년 1반' })
  expect(classButton).toHaveAttribute('aria-pressed', 'false')

  await user.click(classButton)
  expect(classButton).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText('3개')).toBeInTheDocument()
})

test('없는 사용자 주소면 찾을 수 없다고 알려준다', () => {
  renderPage('nobody')

  expect(screen.getByRole('heading', { name: '사용자를 찾을 수 없어요' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '사용자 목록으로' })).toHaveAttribute(
    'href',
    '/admin/users',
  )
})

test('내 계정은 정지하거나 관리자 권한을 직접 바꿀 수 없다', async () => {
  const user = userEvent.setup()
  renderPage('u16')

  expect(screen.getByText('내 계정은 정지할 수 없어요')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '이용 정지' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('checkbox', { name: '관리자 권한' }))
  expect(screen.getByRole('status')).toHaveTextContent('내 관리자 권한은 직접 바꿀 수 없어요')
  expect(screen.getByRole('checkbox', { name: '관리자 권한' })).toBeChecked()
})

test('XP를 조정하면 누적 XP가 바로 바뀌고, 숫자가 아닌 값은 받지 않는다', async () => {
  const user = userEvent.setup()
  renderPage('u1')

  const delta = screen.getByLabelText('증감')
  await user.type(delta, '1a2-')
  expect(delta).toHaveValue('12')

  await user.clear(delta)
  await user.type(delta, '100')
  await user.type(screen.getByLabelText('사유'), '대결 보상 누락')
  await user.click(screen.getByRole('button', { name: '조정 적용' }))

  expect(
    within(screen.getByRole('region', { name: '학습·대결' })).getByText('4,300'),
  ).toBeInTheDocument()
})
