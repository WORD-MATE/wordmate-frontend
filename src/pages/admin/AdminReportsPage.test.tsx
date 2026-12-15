import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminReportsPage from '@/pages/admin/AdminReportsPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = (entry = '/admin/reports') =>
  render(
    <MemoryRouter initialEntries={[entry]}>
      <AdminToastProvider>
        <AdminReportsPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

test('처리 전 신고를 목록에 보여주고 처리 완료로 필터를 바꿀 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  const list = screen.getByRole('list', { name: '신고 목록' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(3)

  await user.click(screen.getByRole('button', { name: '처리 완료', pressed: false }))
  expect(within(list).getAllByRole('listitem')).toHaveLength(1)
  expect(within(list).getByText('abandon (중간고사 대비)')).toBeInTheDocument()
})

test('처리 결과와 메모를 입력해야 신고를 처리할 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  const detail = screen.getByRole('region', { name: '신고 상세' })
  const submit = within(detail).getByRole('button', { name: '처리 완료' })
  expect(submit).toBeDisabled()

  await user.click(within(detail).getByRole('radio', { name: '제재' }))
  expect(within(detail).getByRole('radiogroup', { name: '제재 단계' })).toBeInTheDocument()
  await user.type(within(detail).getByLabelText('판단 메모'), '정답 시간 로그 확인')
  expect(submit).toBeEnabled()

  await user.click(submit)
  expect(screen.getByText('신고를 처리했어요')).toBeInTheDocument()

  expect(
    within(screen.getByRole('region', { name: '신고 상세' })).getByText(
      '처리 완료 · 결과를 바꾸면 이력이 남아요',
    ),
  ).toBeInTheDocument()
  expect(
    within(screen.getByRole('list', { name: '신고 목록' })).getAllByRole('listitem'),
  ).toHaveLength(2)
})

test('부정 의심 탭에서 사용자를 제재할 수 있다', async () => {
  const user = userEvent.setup()
  renderPage('/admin/reports?tab=suspicious')

  const table = screen.getByRole('table', { name: '부정 의심 사용자' })
  expect(within(table).getAllByRole('row')).toHaveLength(4)

  await user.click(within(table).getAllByRole('button', { name: /제재하기$/ })[0])
  const dialog = screen.getByRole('dialog', { name: '한국 제재' })
  await user.click(within(dialog).getByRole('radio', { name: '경고' }))

  const apply = within(dialog).getByRole('button', { name: '적용' })
  expect(apply).toBeDisabled()
  await user.type(within(dialog).getByLabelText('사유 (사용자에게 안내돼요)'), '정답 시간 이상')
  await user.click(apply)

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByText('제재를 적용하고 사용자에게 알렸어요')).toBeInTheDocument()
})

test('처리한 결과와 메모가 처리 완료 상세에 남는다', async () => {
  const user = userEvent.setup()
  renderPage()

  const detail = screen.getByRole('region', { name: '신고 상세' })
  await user.click(within(detail).getByRole('radio', { name: '제재' }))
  await user.type(within(detail).getByLabelText('판단 메모'), '정답 시간 로그 확인')
  await user.click(within(detail).getByRole('button', { name: '처리 완료' }))

  const done = screen.getByRole('region', { name: '신고 상세' })
  expect(within(done).getByText('제재 · 일시 정지')).toBeInTheDocument()
  expect(within(done).getByText('정답 시간 로그 확인')).toBeInTheDocument()
})
