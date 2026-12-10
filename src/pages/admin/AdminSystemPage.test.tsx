import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminSystemPage from '@/pages/admin/AdminSystemPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminToastProvider>
        <AdminSystemPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

test('점검 모드를 켜고 끈다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(screen.getByText('점검 모드 꺼짐')).toBeInTheDocument()
  await user.click(screen.getByRole('checkbox', { name: '점검 모드' }))

  const dialog = screen.getByRole('dialog', { name: '점검 모드를 켤까요?' })
  expect(screen.getByText('점검 모드 꺼짐')).toBeInTheDocument()
  await user.click(within(dialog).getByRole('button', { name: '점검 시작' }))

  expect(screen.getByText('점검 모드 켜짐')).toBeInTheDocument()
  expect(screen.getByRole('status')).toHaveTextContent('점검 모드를 켰어요')
  expect(screen.getByRole('link', { name: '사용자에게 보이는 점검 화면' })).toHaveAttribute(
    'href',
    '/maintenance',
  )
})

test('실패한 배치 작업 수를 보여주고, 지금 실행을 요청한다', async () => {
  const user = userEvent.setup()
  renderPage()

  const jobs = screen.getByRole('region', { name: '배치 작업' })
  expect(within(jobs).getByText('실패 1')).toBeInTheDocument()

  const run = screen.getByRole('button', { name: '랭킹 스냅샷 지금 실행' })
  await user.click(run)
  expect(run).toBeDisabled()
  expect(run).toHaveTextContent('요청 중')

  expect(await screen.findByText('랭킹 스냅샷 실행을 요청했어요')).toBeInTheDocument()
  expect(run).toBeEnabled()
})

test('앱 버전을 고칠 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  const input = screen.getByRole('textbox', { name: 'iOS 최소 버전' })
  await user.clear(input)
  await user.type(input, '1.4.0')

  expect(input).toHaveValue('1.4.0')
  expect(screen.getByRole('textbox', { name: 'iOS 최신 버전' })).toHaveValue('1.3.0')
})

test('앱 버전은 iOS·Android만 관리하고 웹은 없다', () => {
  renderPage()

  const versions = screen.getByRole('table', { name: '앱 버전' })
  expect(within(versions).getByRole('columnheader', { name: '최신' })).toBeInTheDocument()
  expect(within(versions).getByRole('rowheader', { name: 'iOS' })).toBeInTheDocument()
  expect(within(versions).getByRole('rowheader', { name: 'Android' })).toBeInTheDocument()
  expect(within(versions).queryByRole('rowheader', { name: '웹' })).not.toBeInTheDocument()
})

test('버전 형식·순서와 스토어 주소가 맞아야 저장할 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  const save = screen.getByRole('button', { name: '저장' })
  const minimum = screen.getByRole('textbox', { name: 'iOS 최소 버전' })

  await user.clear(minimum)
  await user.type(minimum, '1')
  expect(save).toBeEnabled()
  await user.clear(minimum)
  expect(save).toBeEnabled()

  await user.type(minimum, '9.0.0')
  expect(screen.getByText('iOS: 최소 버전은 최신 버전보다 높을 수 없어요')).toBeInTheDocument()
  expect(save).toBeDisabled()

  await user.clear(minimum)
  await user.type(minimum, 'abc')
  expect(screen.getByText('iOS: 1, 1.2, 1.2.0처럼 숫자와 점으로 적어 주세요')).toBeInTheDocument()
  await user.clear(minimum)

  const store = screen.getByRole('textbox', { name: 'Android' })
  await user.clear(store)
  await user.type(store, 'javascript:alert(1)')
  expect(screen.getByText('Android: https://로 시작하는 주소를 적어 주세요')).toBeInTheDocument()
  expect(save).toBeDisabled()
})

test('점검 안내 문구는 비워도 되고, 끝나는 시각은 지금보다 뒤여야 한다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.clear(screen.getByLabelText('안내 문구'))
  expect(screen.getByText('비워 두면 ‘서버 점검 중입니다.’가 보여요')).toBeInTheDocument()

  fireEvent.change(screen.getByLabelText('종료 예정'), { target: { value: '2026-11-01T04:00' } })
  expect(screen.getByText('종료 예정 시각은 지금보다 뒤여야 해요')).toBeInTheDocument()

  await user.click(screen.getByRole('checkbox', { name: '점검 모드' }))
  expect(
    within(screen.getByRole('dialog', { name: '점검 모드를 켤까요?' })).getByRole('button', {
      name: '점검 시작',
    }),
  ).toBeDisabled()
})
