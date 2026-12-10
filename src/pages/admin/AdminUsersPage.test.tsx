import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminUsersPage from '@/pages/admin/AdminUsersPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminUsersPage />
    </MemoryRouter>,
  )

const rows = () =>
  within(screen.getByRole('table', { name: '사용자 목록' }))
    .getAllByRole('row')
    .slice(1)

test('전체 사용자를 표로 보여준다', () => {
  renderPage()

  expect(rows()).toHaveLength(18)
  expect(screen.getByText('18명 / 전체 18명')).toBeInTheDocument()
  expect(within(rows()[0]).getByRole('link', { name: '한국' })).toHaveAttribute(
    'href',
    '/admin/users/u1',
  )
})

test('학번으로 검색하면 해당 사용자만 남는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.type(screen.getByRole('searchbox', { name: '이름 또는 학번 검색' }), '2215')

  expect(rows()).toHaveLength(1)
  expect(screen.getByText('1명 / 전체 18명')).toBeInTheDocument()
})

test('역할과 상태로 거른다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '교사' }))
  expect(rows()).toHaveLength(2)

  await user.click(screen.getByRole('radio', { name: '전체' }))
  await user.selectOptions(screen.getByRole('combobox', { name: '계정 상태' }), 'SUSPENDED')
  expect(rows()).toHaveLength(1)
  expect(within(rows()[0]).getByText('이용 정지')).toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: '교사' }))
  expect(screen.queryByRole('row', { name: /한국/ })).not.toBeInTheDocument()
  expect(screen.getByText('조건에 맞는 사용자가 없어요')).toBeInTheDocument()
})
