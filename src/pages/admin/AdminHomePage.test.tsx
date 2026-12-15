import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import AdminHomePage from '@/pages/admin/AdminHomePage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminHomePage />
    </MemoryRouter>,
  )

test('오늘 지표와 일별 접속자 그래프를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '개요' })).toBeInTheDocument()
  expect(screen.getByText('어제보다 22명 적어요')).toBeInTheDocument()
  expect(screen.getByRole('img', { name: '최근 7일 일별 접속자 수' })).toBeInTheDocument()
  expect(screen.getByText('오늘')).toBeInTheDocument()
})

test('처리할 일은 대기 수와 함께 해당 화면으로 연결된다', () => {
  renderPage()

  const todo = screen.getByRole('region', { name: '처리할 일' })
  expect(within(todo).getByRole('link', { name: /미처리 신고\s*3/ })).toHaveAttribute(
    'href',
    '/admin/reports',
  )
  expect(within(todo).getByRole('link', { name: /부정 의심 사용자/ })).toHaveAttribute(
    'href',
    '/admin/reports?tab=suspicious',
  )
  expect(within(todo).getByRole('link', { name: /실패한 배치 작업\s*1/ })).toHaveAttribute(
    'href',
    '/admin/system',
  )
})

test('최근 관리자 작업 5건과 감사 로그 링크를 보여준다', () => {
  renderPage()

  const recent = screen.getByRole('region', { name: '최근 관리자 작업' })
  expect(within(recent).getAllByRole('listitem')).toHaveLength(5)
  expect(within(recent).getByRole('link', { name: '감사 로그' })).toHaveAttribute(
    'href',
    '/admin/system',
  )
})
