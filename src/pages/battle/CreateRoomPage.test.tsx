import { fireEvent, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import CreateRoomPage from '@/pages/battle/CreateRoomPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <CreateRoomPage />
    </MemoryRouter>,
  )

const summary = () => within(screen.getByRole('region', { name: '이렇게 만들어요' }))

const summaryValue = (term: string) =>
  within(summary().getByText(term).parentElement as HTMLElement).getByRole('definition').textContent

test('기본 선택으로 요약을 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '대결방 만들기' })).toBeInTheDocument()
  expect(summaryValue('단어팩')).toBe('수능 필수 영단어 Day 12')
  expect(summaryValue('문제 방식')).toBe('영어 4지선다')
  expect(summaryValue('문항')).toBe('10문항 · 10초')
  expect(summaryValue('예상 시간')).toBe('약 2분')
  expect(summaryValue('인원')).toBe('최대 8명')
})

test('단어 10개 미만인 단어팩은 고를 수 없다', () => {
  renderPage()

  expect(screen.getByRole('radio', { name: /수능 필수 영단어 Day 12/ })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: /중간고사 대비/ })).toBeInTheDocument()
  expect(screen.queryByRole('radio', { name: /오늘 외운 단어/ })).not.toBeInTheDocument()
  expect(screen.getByText('단어 10개 이상인 단어팩만 고를 수 있어요')).toBeInTheDocument()
})

test('단어팩을 바꾸면 요약이 따라 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: /토익 빈출 동사/ }))

  expect(screen.getByRole('radio', { name: /토익 빈출 동사/ })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  expect(summaryValue('단어팩')).toBe('토익 빈출 동사')
})

test('문제 방식을 바꾸면 요약이 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '영어 보고 뜻 고르기' }))

  expect(summaryValue('문제 방식')).toBe('뜻 4지선다')
})

test('문항 수와 시간을 바꾸면 문항과 예상 시간이 바뀐다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('radio', { name: '30문항' }))
  await user.click(screen.getByRole('radio', { name: '15초' }))

  expect(summaryValue('문항')).toBe('30문항 · 15초')
  expect(summaryValue('예상 시간')).toBe('약 8분')
})

test('인원 슬라이더를 움직이면 인원이 바뀐다', () => {
  renderPage()

  const slider = screen.getByRole('slider', { name: '최대 인원' })
  expect(slider).toHaveValue('8')
  expect(slider).toHaveAttribute('min', '2')
  expect(slider).toHaveAttribute('max', '30')
  expect(summaryValue('인원')).toBe('최대 8명')

  fireEvent.change(slider, { target: { value: '16' } })

  expect(slider).toHaveValue('16')
  expect(screen.getByText('16명')).toBeInTheDocument()
  expect(summaryValue('인원')).toBe('최대 16명')
})

test('방 만들기 버튼과 안내를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('link', { name: '방 만들기' })).toHaveAttribute(
    'href',
    '/battle/rooms/K7Q2MX',
  )
  expect(
    screen.getByText('만들면 초대 코드가 생겨요. 친구에게 코드를 알려 주세요.'),
  ).toBeInTheDocument()
})

test('단어팩 축에서 화살표 키로 선택을 옮긴다', async () => {
  const user = userEvent.setup()
  renderPage()

  const first = screen.getByRole('radio', { name: /수능 필수 영단어 Day 12/ })
  expect(first).toHaveAttribute('tabindex', '0')
  first.focus()
  await user.keyboard('{ArrowRight}')

  const second = screen.getByRole('radio', { name: /교과서 2학년 3단원/ })
  expect(second).toHaveAttribute('aria-checked', 'true')
  expect(second).toHaveFocus()
  expect(summaryValue('단어팩')).toBe('교과서 2학년 3단원')
})
