import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminMorningPage from '@/pages/admin/AdminMorningPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminToastProvider>
        <AdminMorningPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

const detail = () => screen.getByRole('region', { name: '문장 상세' })

test('검수 대기 문장을 게시 예약하면 상태가 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(within(detail()).getByText('Progress, not perfection, is what matters.')).toBeVisible()
  await user.click(within(detail()).getByRole('button', { name: '검수 완료 · 게시 예약' }))

  expect(screen.getByRole('status')).toHaveTextContent('게시 예약했어요')
  expect(within(detail()).getByRole('button', { name: '예약 취소' })).toBeInTheDocument()
  expect(
    within(detail()).queryByRole('button', { name: '검수 완료 · 게시 예약' }),
  ).not.toBeInTheDocument()
})

test('붙여넣은 게시물을 분석해 검수 대기로 등록한다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '새 문장' }))
  await user.click(screen.getByLabelText('게시물 내용'))
  await user.paste('Keep going.\n계속 나아가라.\nkeep - 유지하다')
  await user.click(screen.getByRole('button', { name: '분석하기' }))

  expect(screen.getByLabelText('영어 문장')).toHaveValue('Keep going.')
  expect(screen.getByLabelText('뜻')).toHaveValue('계속 나아가라.')
  expect(screen.getByLabelText('빈칸 채우기 정답')).toHaveValue('keep')

  await user.click(screen.getByRole('button', { name: '등록 (검수 대기)' }))

  expect(screen.getByRole('status')).toHaveTextContent('검수 대기로 등록했어요')
  expect(within(detail()).getByRole('heading', { name: 'Keep going.' })).toBeInTheDocument()
})

test('빈칸 정답이 문장에 없으면 등록할 수 없다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '새 문장' }))
  await user.click(screen.getByLabelText('게시물 내용'))
  await user.paste('Keep going.\n계속.\nstop - 멈추다')
  await user.click(screen.getByRole('button', { name: '분석하기' }))

  expect(screen.getByText('빈칸 정답이 문장 안에 없어요')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '등록 (검수 대기)' })).toBeDisabled()
})

test('이미 문장이 있는 날짜에 등록하면 바꿀지 묻고, 바꾸면 하나만 남는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '새 문장' }))
  const date = screen.getByLabelText('게시 날짜')
  await user.clear(date)
  await user.type(date, '2026-11-10')
  expect(
    screen.getByText('이 날짜에 이미 문장이 있어요. 등록하면 교체할지 물어봐요.'),
  ).toBeInTheDocument()

  await user.click(screen.getByLabelText('게시물 내용'))
  await user.paste('Keep going.\n계속 나아가라.\nkeep - 유지하다')
  await user.click(screen.getByRole('button', { name: '분석하기' }))
  await user.click(screen.getByRole('button', { name: '등록 (검수 대기)' }))

  const dialog = screen.getByRole('dialog', { name: '2026.11.10 문장을 바꿀까요?' })
  await user.click(within(dialog).getByRole('button', { name: '바꾸기' }))

  const items = within(screen.getByRole('list', { name: '오늘의 문장 목록' })).getAllByRole(
    'listitem',
  )
  expect(items).toHaveLength(4)
  expect(within(items[0]).getByText('Keep going.')).toBeInTheDocument()
  expect(within(detail()).getByText('계속 나아가라.')).toBeInTheDocument()
})
