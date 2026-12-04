import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import SessionDetailPage from '@/pages/study-log/SessionDetailPage'
import { paths } from '@/routes/paths'

const renderPage = (sessionId = 'session-12') =>
  render(
    <MemoryRouter initialEntries={[`/study-log/${sessionId}`]}>
      <Routes>
        <Route path={paths.studyLogSession} element={<SessionDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )

const wordList = () => screen.getByRole('region', { name: '푼 단어' })

test('세션 정보와 푼 단어 목록을 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '수능 필수 영단어 Day 12' })).toBeInTheDocument()
  expect(screen.getByText('4지선다 · 영→한 · 11월 8일 16:40')).toBeInTheDocument()

  const list = wordList()
  expect(within(list).getByRole('heading', { name: '푼 단어 20' })).toBeInTheDocument()
  expect(within(list).getAllByRole('listitem')).toHaveLength(20)
  expect(within(list).getByText('abandon')).toBeInTheDocument()
  expect(within(list).getByText('버리다, 포기하다')).toBeInTheDocument()
})

test('틀린 단어만 켜면 오답만 남는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('checkbox', { name: '틀린 단어만' }))

  const list = wordList()
  const items = within(list).getAllByRole('listitem')
  expect(items).toHaveLength(3)
  expect(within(list).getByText('accurate')).toBeInTheDocument()
  expect(within(list).queryByText('abandon')).not.toBeInTheDocument()
  expect(within(items[0]).getByRole('img', { name: '오답' })).toBeInTheDocument()
})

test('결과 카드에 정답률과 다시 풀기 버튼을 보여준다', () => {
  renderPage()

  const result = screen.getByRole('region', { name: '결과' })
  expect(within(result).getByText('85')).toBeInTheDocument()
  expect(within(result).getByText('17개')).toBeInTheDocument()
  expect(within(result).getByText('+17 XP')).toBeInTheDocument()
  expect(within(result).getByRole('link', { name: '틀린 3개 다시 풀기' })).toHaveAttribute(
    'href',
    '/wrong-notes',
  )
  expect(within(result).getByRole('link', { name: '오답노트에서 보기' })).toBeInTheDocument()
})

test('다른 세션도 문항 수에 맞는 목록을 보여준다', () => {
  renderPage('session-11')

  const list = wordList()
  expect(within(list).getByRole('heading', { name: '푼 단어 15' })).toBeInTheDocument()
  expect(within(list).getAllByRole('img', { name: '오답' })).toHaveLength(6)
})

test('없는 기록이면 안내를 보여준다', () => {
  renderPage('session-999')

  expect(screen.getByRole('heading', { name: '풀이 기록을 찾을 수 없어요' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '학습 기록으로' })).toHaveAttribute('href', '/study-log')
})
