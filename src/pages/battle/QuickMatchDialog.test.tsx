import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QuickMatchDialog from '@/pages/battle/QuickMatchDialog'

test('제목과 준비 중 안내를 보여준다', () => {
  render(<QuickMatchDialog onClose={() => {}} />)

  expect(screen.getByRole('dialog', { name: '상대를 찾고 있어요' })).toBeInTheDocument()
  expect(
    screen.getByText('빠른 매칭은 아직 준비 중이에요. 초대 코드로 대결해 주세요.'),
  ).toBeInTheDocument()
})

test('매칭 취소를 누르면 닫는다', async () => {
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={onClose} />)

  await user.click(screen.getByRole('button', { name: '매칭 취소' }))

  expect(onClose).toHaveBeenCalledTimes(1)
})

test('Escape로 닫는다', async () => {
  const onClose = vi.fn()
  const user = userEvent.setup()
  render(<QuickMatchDialog onClose={onClose} />)

  await user.keyboard('{Escape}')

  expect(onClose).toHaveBeenCalled()
})
