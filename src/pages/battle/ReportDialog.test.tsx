import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ReportDialog from '@/pages/battle/ReportDialog'

const renderDialog = () => {
  const onClose = vi.fn()
  const onSubmit = vi.fn()
  render(<ReportDialog playerName="안율" onClose={onClose} onSubmit={onSubmit} />)
  return { onClose, onSubmit }
}

test('참가자 이름과 신고 사유를 보여준다', () => {
  renderDialog()

  const dialog = screen.getByRole('dialog', { name: '안율님을 신고할까요?' })
  expect(within(dialog).getAllByRole('radio')).toHaveLength(4)
  expect(within(dialog).getByRole('radio', { name: '불쾌한 리액션' })).toBeInTheDocument()
  expect(within(dialog).getByPlaceholderText('자세한 내용 (선택)')).toBeInTheDocument()
})

test('사유를 고르기 전에는 신고할 수 없다', async () => {
  const user = userEvent.setup()
  const { onSubmit } = renderDialog()

  const report = screen.getByRole('button', { name: '신고하기' })
  expect(report).toBeDisabled()

  await user.click(report)

  expect(onSubmit).not.toHaveBeenCalled()
})

test('사유를 고르면 신고를 보낼 수 있다', async () => {
  const user = userEvent.setup()
  const { onSubmit } = renderDialog()

  await user.click(screen.getByRole('radio', { name: '기타' }))
  await user.type(screen.getByPlaceholderText('자세한 내용 (선택)'), '  그냥  ')
  await user.click(screen.getByRole('button', { name: '신고하기' }))

  expect(screen.getByRole('radio', { name: '기타' })).toBeChecked()
  expect(onSubmit).toHaveBeenCalledWith({ reasonId: 'other', detail: '그냥' })
})

test('취소와 Escape로 닫는다', async () => {
  const user = userEvent.setup()
  const { onClose, onSubmit } = renderDialog()

  await user.click(screen.getByRole('button', { name: '취소' }))
  await user.keyboard('{Escape}')

  expect(onClose).toHaveBeenCalledTimes(2)
  expect(onSubmit).not.toHaveBeenCalled()
})

test('첫 번째 사유에 포커스를 둔다', () => {
  renderDialog()

  expect(screen.getByRole('radio', { name: /부정 행위/ })).toHaveFocus()
})
