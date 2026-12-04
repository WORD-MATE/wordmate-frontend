import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import TermsPage from '@/pages/my-page/TermsPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <TermsPage />
    </MemoryRouter>,
  )

test('이용약관을 먼저 보여준다', () => {
  renderPage()

  const doc = screen.getByRole('article', { name: '서비스 이용약관' })
  expect(within(doc).getByRole('heading', { name: '서비스 이용약관' })).toBeInTheDocument()
  expect(within(doc).getByText('v2 · 2026.09.01 시행')).toBeInTheDocument()
  expect(within(doc).getByRole('heading', { name: '제1조 (목적)' })).toBeInTheDocument()
  expect(within(doc).getAllByRole('heading', { level: 3 })).toHaveLength(10)
})

test('개인정보처리방침 탭으로 바꾼다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '개인정보처리방침' }))

  const doc = screen.getByRole('article', { name: '개인정보처리방침' })
  expect(within(doc).getByText('v3 · 2026.09.01 시행')).toBeInTheDocument()
  expect(within(doc).getByRole('heading', { name: '제1조 (수집하는 항목)' })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: '제1조 (목적)' })).not.toBeInTheDocument()
})
