import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import WrongNotesPage from '@/pages/wrong-notes/WrongNotesPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <WrongNotesPage />
    </MemoryRouter>,
  )

const cards = () => screen.getAllByRole('listitem')

test('오답 카드와 유형 필터를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('radio', { name: '오답 7' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '졸업 2' })).toBeInTheDocument()
  expect(cards()).toHaveLength(7)

  const first = cards()[0]
  expect(first).toHaveTextContent('anticipate')
  expect(first).toHaveTextContent('영어 4지선다')
  expect(first).toHaveTextContent('3회')
  expect(first).toHaveTextContent('학습 · 11.08')
})

test('유형 칩을 고르면 그 유형만 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: /한국어 4지선다/ }))

  expect(cards()).toHaveLength(3)
  expect(screen.queryByText('anticipate')).not.toBeInTheDocument()
})

test('많이 틀린 순으로 정렬한다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '많이 틀린 순' }))

  expect(cards()[0]).toHaveTextContent('distinguish')
})

test('전체 다시 풀기는 학습 화면으로 연결한다', () => {
  renderPage()

  expect(screen.getByRole('link', { name: '전체 다시 풀기' })).toHaveAttribute(
    'href',
    '/word-packs/suneung-12/study/multiple-choice',
  )
})

test('카드를 고르면 선택 바와 다시 풀기 개수가 나온다', async () => {
  const user = userEvent.setup()
  renderPage()

  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'apparent 선택' }))

  const toolbar = screen.getByRole('toolbar', { name: '선택한 오답' })
  expect(within(toolbar).getByText('2개 선택')).toBeInTheDocument()
  expect(screen.getByRole('checkbox', { name: 'anticipate 선택' })).toBeChecked()
  expect(screen.getByRole('link', { name: '2개 다시 풀기' })).toBeInTheDocument()
})

test('다시 누르면 선택이 풀린다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))

  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: '전체 다시 풀기' })).toBeInTheDocument()
})

test('선택한 단어를 졸업시키면 오답 탭에 남은 채 개수만 줄어든다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'apparent 선택' }))
  await user.click(screen.getByRole('button', { name: '졸업' }))

  expect(screen.getByRole('radio', { name: '오답 5' })).toBeChecked()
  expect(screen.getByRole('radio', { name: '졸업 4' })).not.toBeChecked()
  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
  expect(screen.queryByText('anticipate')).not.toBeInTheDocument()
})

test('졸업시킨 단어는 졸업 탭에서 볼 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'apparent 선택' }))
  await user.click(screen.getByRole('button', { name: '졸업' }))
  await user.click(screen.getByRole('radio', { name: '졸업 4' }))

  expect(cards()).toHaveLength(4)
  expect(within(cards()[0]).getByText('anticipate')).toBeInTheDocument()
})

test('선택한 단어를 삭제하면 목록에서만 사라진다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'assume 선택' }))
  await user.click(screen.getByRole('button', { name: '삭제' }))

  expect(screen.getByRole('radio', { name: '오답 6' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '졸업 2' })).toBeInTheDocument()
  expect(screen.queryByText('assume')).not.toBeInTheDocument()
})

test('졸업 탭은 안내와 졸업 정보를 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '졸업 2' }))

  expect(screen.getByText('졸업한 단어를 다시 틀리면 오답 목록으로 돌아와요.')).toBeInTheDocument()
  const first = cards()[0]
  expect(first).toHaveTextContent('achieve')
  expect(first).toHaveTextContent('틀린 횟수 2회')
  expect(first).toHaveTextContent('11.06 졸업')
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
})

test('유형 칩을 바꾸면 선택이 풀린다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'apparent 선택' }))
  expect(
    within(screen.getByRole('toolbar', { name: '선택한 오답' })).getByText('2개 선택'),
  ).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /영어 4지선다/ }))

  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
  expect(screen.getByRole('link', { name: '전체 다시 풀기' })).toBeInTheDocument()
})

test('정렬을 바꿔도 선택이 풀린다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('radio', { name: '많이 틀린 순' }))

  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
})
