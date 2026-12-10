import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import AdminForbiddenWordsPage from '@/pages/admin/AdminForbiddenWordsPage'
import AdminToastProvider from '@/pages/admin/AdminToastProvider'

const renderPage = () =>
  render(
    <MemoryRouter>
      <AdminToastProvider>
        <AdminForbiddenWordsPage />
      </AdminToastProvider>
    </MemoryRouter>,
  )

const forbiddenList = () => screen.getByRole('list', { name: '금칙어 목록' })

test('금칙어를 추가하고 삭제한다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(within(forbiddenList()).getAllByRole('listitem')).toHaveLength(4)

  await user.type(screen.getByRole('textbox', { name: '금칙어 추가' }), '바보')
  await user.click(
    within(screen.getByRole('region', { name: /^금칙어/ })).getByRole('button', { name: '추가' }),
  )
  expect(within(forbiddenList()).getByText('바보')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '바보 삭제' }))
  expect(within(forbiddenList()).queryByText('바보')).not.toBeInTheDocument()
  expect(screen.getByRole('status', { name: '' })).toHaveTextContent('삭제했어요')
})

test('이미 있는 단어는 추가할 수 없다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.type(screen.getByRole('textbox', { name: '금칙어 추가' }), 'F U C K')

  expect(screen.getByText('이미 등록된 단어예요 (fuck)')).toBeInTheDocument()
  expect(
    within(screen.getByRole('region', { name: /^금칙어/ })).getByRole('button', { name: '추가' }),
  ).toBeDisabled()
})

test('띄어쓰기·숫자로 우회해도 금칙어를 찾고, 허용 단어는 통과시킨다', async () => {
  const user = userEvent.setup()
  renderPage()

  const input = screen.getByRole('textbox', { name: '검사할 문장' })
  await user.type(input, '시 1 발 단어장')
  expect(screen.getByText('“시발”이 들어 있어 저장할 수 없어요')).toBeInTheDocument()

  await user.clear(input)
  await user.type(input, 'I assume so')
  expect(screen.getByText('저장할 수 있어요')).toBeInTheDocument()
})

test('다른 목록에 있거나 숫자·기호뿐인 단어는 추가할 수 없다', async () => {
  const user = userEvent.setup()
  renderPage()

  const input = screen.getByRole('textbox', { name: '금칙어 추가' })
  const addButton = within(screen.getByRole('region', { name: /^금칙어/ })).getByRole('button', {
    name: '추가',
  })

  await user.type(input, 'assume')
  expect(screen.getByText('허용 단어에 이미 있어요 (assume)')).toBeInTheDocument()
  expect(addButton).toBeDisabled()

  await user.clear(input)
  await user.type(input, '1234!')
  expect(screen.getByText('숫자·기호만으로는 등록할 수 없어요')).toBeInTheDocument()
  expect(addButton).toBeDisabled()
})
