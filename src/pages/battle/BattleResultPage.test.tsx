import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import BattleResultPage from '@/pages/battle/BattleResultPage'
import { paths } from '@/routes/paths'

const renderPage = (state?: { score: number; correct: number }) =>
  render(
    <MemoryRouter initialEntries={[{ pathname: '/battle/rooms/K7Q2MX/result', state }]}>
      <Routes>
        <Route path={paths.battleResult} element={<BattleResultPage />} />
      </Routes>
    </MemoryRouter>,
  )

test('내 순위에 맞는 헤딩과 시상대를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '1위! 축하해요' })).toBeInTheDocument()

  const podium = screen.getByRole('list', { name: '상위 3명' })
  const places = within(podium).getAllByRole('listitem')
  expect(places).toHaveLength(3)
  expect(places[0]).toHaveTextContent('옥물결')
  expect(places[1]).toHaveTextContent('한국')
  expect(places[2]).toHaveTextContent('안율')
})

test('내 점수 카드를 보여준다', () => {
  renderPage()

  const card = screen.getByRole('group', { name: '내 결과' })
  expect(within(card).getByText('내 점수')).toBeInTheDocument()
  expect(within(card).getByText('1,320')).toBeInTheDocument()
  expect(within(card).getByText('/10')).toBeInTheDocument()
  expect(within(card).getByText('+30')).toBeInTheDocument()
})

test('대결 진행 화면에서 넘겨준 점수와 정답 수를 쓴다', () => {
  renderPage({ score: 1100, correct: 8 })

  expect(screen.getByRole('heading', { name: '2위로 마쳤어요' })).toBeInTheDocument()
  const card = screen.getByRole('group', { name: '내 결과' })
  expect(within(card).getByText('1,100')).toBeInTheDocument()
  expect(within(card).getByText('8')).toBeInTheDocument()
})

test('전체 순위를 점수 순으로 보여준다', () => {
  renderPage()

  const rows = screen.getAllByRole('listitem').filter((row) => row.textContent?.includes('개 정답'))
  expect(rows).toHaveLength(4)
  expect(rows[0]).toHaveTextContent('한국 · 9개 정답')
  expect(rows[3]).toHaveTextContent('양지우 · 6개 정답')
})

test('내 줄에는 신고 버튼이 없다', () => {
  renderPage()

  expect(screen.queryByRole('button', { name: '한국 신고' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '옥물결 신고' })).toBeInTheDocument()
})

test('신고를 누르면 신고 모달이 열린다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))

  expect(screen.getByRole('dialog', { name: '옥물결님을 신고할까요?' })).toBeInTheDocument()
})

test('모달에서 신고를 보내면 그 참가자만 신고함으로 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('radio', { name: '불쾌한 리액션' }))
  await user.click(screen.getByRole('button', { name: '신고하기' }))

  const reported = screen.getByRole('button', { name: '옥물결 신고함' })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(reported).toHaveAttribute('aria-disabled', 'true')
  expect(screen.getByRole('button', { name: '안율 신고' })).not.toHaveAttribute(
    'aria-disabled',
    'true',
  )
})

test('신고를 보낸 뒤에도 포커스가 그 버튼에 남는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('radio', { name: '불쾌한 리액션' }))
  await user.click(screen.getByRole('button', { name: '신고하기' }))

  expect(screen.getByRole('button', { name: '옥물결 신고함' })).toHaveFocus()
  expect(document.body).not.toHaveFocus()
})

test('이미 신고한 참가자는 다시 눌러도 모달이 열리지 않는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('radio', { name: '불쾌한 리액션' }))
  await user.click(screen.getByRole('button', { name: '신고하기' }))
  await user.click(screen.getByRole('button', { name: '옥물결 신고함' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('모달을 취소하면 신고 상태가 그대로다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '옥물결 신고' }))
  await user.click(screen.getByRole('button', { name: '취소' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: '옥물결 신고' })).not.toHaveAttribute(
    'aria-disabled',
    'true',
  )
})

test('틀린 단어와 오답노트 링크를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '틀린 단어 1' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '오답노트로' })).toHaveAttribute('href', '/wrong-notes')
  expect(screen.getByText('anticipate')).toBeInTheDocument()
  expect(screen.getByText('예상하다, 기대하다')).toBeInTheDocument()
})
