import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminInquiriesPage from '@/pages/admin/AdminInquiriesPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminToastProvider>
        <AdminInquiriesPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

const inquiryItems = () =>
  within(screen.getByRole('list', { name: '문의 목록' })).getAllByRole('listitem')

test('답변 대기 문의만 보여주고 전체로 바꿀 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(inquiryItems()).toHaveLength(2)

  await user.click(screen.getByRole('button', { name: '전체 3' }))
  expect(inquiryItems()).toHaveLength(3)
})

test('답변을 보내면 답변 완료로 바뀌고 대기 목록에서 빠진다', async () => {
  const user = userEvent.setup()
  renderPage()

  const detail = screen.getByRole('region', { name: '문의 상세' })
  expect(
    within(detail).getByRole('heading', { name: '대결 XP가 안 들어왔어요' }),
  ).toBeInTheDocument()

  const send = within(detail).getByRole('button', { name: '답변 보내기' })
  expect(send).toBeDisabled()
  await user.type(within(detail).getByLabelText('답변'), 'XP를 다시 지급했어요.')
  await user.click(send)

  expect(screen.getByText('답변을 보냈어요')).toBeInTheDocument()

  expect(
    within(screen.getByRole('region', { name: '문의 상세' })).getByText('11.08 답변 완료'),
  ).toBeInTheDocument()
  expect(inquiryItems()).toHaveLength(1)
})
