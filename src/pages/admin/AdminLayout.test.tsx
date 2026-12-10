import { render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AdminLayout from '@/pages/admin/AdminLayout'
import { paths } from '@/routes/paths'

const renderLayout = (path: string = paths.admin) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route path={paths.admin} element={<p>개요 내용</p>} />
          <Route path={paths.adminReports} element={<p>신고 내용</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  )

test('관리자 메뉴와 처리 대기 수를 보여준다', () => {
  renderLayout()

  const nav = screen.getByRole('navigation', { name: '관리자 메뉴' })
  expect(within(nav).getByRole('link', { name: '개요' })).toHaveAttribute('aria-current', 'page')
  expect(within(nav).getByRole('link', { name: '신고·제재, 처리 대기 3건' })).toHaveAttribute(
    'href',
    paths.adminReports,
  )
  expect(within(nav).getByRole('link', { name: '시스템, 처리 대기 1건' })).toBeInTheDocument()
  expect(within(nav).getByRole('link', { name: '사용자 관리' })).toBeInTheDocument()
  expect(screen.getByText('개요 내용')).toBeInTheDocument()
})

test('지금 보고 있는 메뉴를 표시한다', () => {
  renderLayout(paths.adminReports)

  const nav = screen.getByRole('navigation', { name: '관리자 메뉴' })
  expect(within(nav).getByRole('link', { name: '신고·제재, 처리 대기 3건' })).toHaveAttribute(
    'aria-current',
    'page',
  )
  expect(within(nav).getByRole('link', { name: '개요' })).not.toHaveAttribute('aria-current')
  expect(screen.getByText('신고 내용')).toBeInTheDocument()
})

test('서비스로 돌아가는 링크가 있다', () => {
  renderLayout()

  const links = screen.getAllByRole('link', { name: '서비스로' })
  expect(links.length).toBeGreaterThan(0)
  links.forEach((link) => expect(link).toHaveAttribute('href', paths.home))
})

test('관리자가 아니면 서비스 홈으로 돌려보낸다', () => {
  render(
    <MemoryRouter initialEntries={[paths.admin]}>
      <Routes>
        <Route
          element={<AdminLayout sessionUser={{ userId: 'u1', name: '한국', isAdmin: false }} />}
        >
          <Route path={paths.admin} element={<p>개요 내용</p>} />
        </Route>
        <Route path={paths.home} element={<p>서비스 홈</p>} />
      </Routes>
    </MemoryRouter>,
  )

  expect(screen.getByText('서비스 홈')).toBeInTheDocument()
  expect(screen.queryByText('개요 내용')).not.toBeInTheDocument()
})
