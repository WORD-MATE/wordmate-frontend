import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminNoticesPage from '@/pages/admin/AdminNoticesPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminToastProvider>
        <AdminNoticesPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

test('고정된 공지를 위에 보여준다', () => {
  renderPage()

  const rows = within(screen.getByRole('table', { name: '공지사항' }))
    .getAllByRole('row')
    .slice(1)
  expect(rows).toHaveLength(3)
  expect(within(rows[0]).getByText('고정')).toBeInTheDocument()
  expect(within(rows[1]).getByText('고정')).toBeInTheDocument()
  expect(within(rows[2]).queryByText('고정')).not.toBeInTheDocument()
})

test('공지 작성은 제목과 본문을 모두 써야 저장된다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '공지 작성' }))
  const dialog = screen.getByRole('dialog', { name: '공지 작성' })
  const save = within(dialog).getByRole('button', { name: '저장' })
  expect(save).toBeDisabled()
  expect(within(dialog).getByRole('checkbox', { name: '상단 고정' })).toBeInTheDocument()

  await user.type(within(dialog).getByRole('textbox', { name: '제목' }), '점검 안내')
  expect(save).toBeDisabled()
  await user.type(within(dialog).getByRole('textbox', { name: '본문' }), '새벽에 점검해요')
  await user.click(save)

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('저장했어요')
})

test('탭을 바꾸면 FAQ와 약관 버전을 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: 'FAQ 3' }))
  expect(screen.getByRole('table', { name: 'FAQ' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'FAQ 추가' })).toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: '약관 버전 3' }))
  expect(screen.getByRole('region', { name: '이용약관' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'FAQ 추가' })).not.toBeInTheDocument()
})

test('공지를 수정하면 원래 내용이 채워져 있고 저장하면 목록에 반영된다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '11월 12일 새벽 서버 점검 안내 수정' }))
  const dialog = screen.getByRole('dialog', { name: '공지 수정' })
  const title = within(dialog).getByRole('textbox', { name: '제목' })
  expect(title).toHaveValue('11월 12일 새벽 서버 점검 안내')
  expect(within(dialog).getByRole('textbox', { name: '본문' })).not.toHaveValue('')

  await user.clear(title)
  await user.type(title, '11월 12일 점검 시간 변경')
  await user.click(within(dialog).getByRole('button', { name: '저장' }))

  const table = screen.getByRole('table', { name: '공지사항' })
  expect(within(table).getByText('11월 12일 점검 시간 변경')).toBeInTheDocument()
  expect(within(table).queryByText('11월 12일 새벽 서버 점검 안내')).not.toBeInTheDocument()
})

test('푸시 알림을 켜면 모두에게 간다고 알려준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '공지 작성' }))
  const dialog = screen.getByRole('dialog', { name: '공지 작성' })
  await user.click(within(dialog).getByRole('checkbox', { name: '푸시 알림 보내기' }))

  expect(
    within(dialog).getByText(
      '저장하면 모든 사용자에게 바로 알림이 가요. 보낸 알림은 취소할 수 없어요.',
    ),
  ).toBeInTheDocument()
})
