import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminSeasonsPage from '@/pages/admin/AdminSeasonsPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminToastProvider>
        <AdminSeasonsPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

const rankItems = () =>
  within(screen.getByRole('list', { name: '최종 순위' })).getAllByRole('listitem')

test('부정 의심 사용자는 처음부터 제외되고 다시 포함하면 순위가 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  const suspect = rankItems()[2]
  expect(within(suspect).getByText('의심')).toBeInTheDocument()
  expect(within(suspect).getByText('-')).toBeInTheDocument()
  expect(within(rankItems()[3]).getByText('3')).toBeInTheDocument()

  await user.click(within(suspect).getByRole('button', { name: /순위에 다시 포함$/ }))
  expect(within(rankItems()[2]).getByText('3')).toBeInTheDocument()
  expect(within(rankItems()[3]).getByText('4')).toBeInTheDocument()
})

test('시즌을 확정하면 되돌릴 수 없다는 확인을 거쳐 확정된다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '시즌 확정' }))
  const dialog = screen.getByRole('dialog', { name: '11월 1주차 시즌을 확정할까요?' })
  expect(within(dialog).getByText(/제외 1명 반영/)).toBeInTheDocument()
  await user.click(within(dialog).getByRole('button', { name: '확정' }))

  expect(screen.getByText('시즌을 확정했어요')).toBeInTheDocument()
  expect(screen.getByText(/^\d{2}\.\d{2} \d{2}:\d{2} · 한국 확정$/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /순위에서 제외$/ })).not.toBeInTheDocument()
})

test('마감에 실패한 시즌은 다시 실행할 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: /월간 · 10\.01 ~ 10\.31/ }))
  const detail = screen.getByRole('region', { name: '시즌 상세' })
  expect(within(detail).getByText('자동 마감에 실패했어요')).toBeInTheDocument()

  await user.click(within(detail).getByRole('button', { name: '다시 실행' }))
  expect(screen.getByText('마감을 다시 실행했어요')).toBeInTheDocument()
  expect(within(detail).getByRole('button', { name: '시즌 확정' })).toBeInTheDocument()
})

test('제외 목록은 시즌마다 따로 관리된다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(within(rankItems()[0]).getByRole('button', { name: /순위에서 제외$/ }))
  expect(within(rankItems()[0]).getByText('-')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /10월 4주차/ }))
  expect(within(rankItems()[0]).getByText('1')).toBeInTheDocument()
})
