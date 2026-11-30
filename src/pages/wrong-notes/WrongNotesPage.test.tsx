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

test('졸업시키면 오답에서 빠지고 졸업 탭으로 넘어간다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: 'anticipate 졸업시키기' }))

  expect(screen.getByRole('radio', { name: '오답 6' })).toBeInTheDocument()
  expect(screen.queryByText('anticipate')).not.toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: '졸업 3' }))

  expect(cards()).toHaveLength(3)
  expect(within(cards()[0]).getByText('anticipate')).toBeInTheDocument()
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
  expect(screen.queryByRole('button', { name: /졸업시키기/ })).not.toBeInTheDocument()
})
