import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import DailyQuizPage from '@/pages/daily/DailyQuizPage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <DailyQuizPage />
    </MemoryRouter>,
  )

const answer = (label: string) => screen.getByRole('button', { name: new RegExp(label) })

test('첫 문항과 진행률을 보여준다', () => {
  renderPage()

  expect(screen.getByText('빈칸 채우기')).toBeInTheDocument()
  expect(
    screen.getByRole('heading', {
      name: 'Small ______, repeated every day, quietly shape who we become.',
    }),
  ).toBeInTheDocument()
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  expect(screen.getByText('1/3')).toBeInTheDocument()
})

test('정답을 고르면 해설과 다음 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(answer('habits'))

  expect(screen.getByText('정답이에요')).toBeInTheDocument()
  expect(
    screen.getByText('매일 반복되는 작은 습관이 우리를 만든다는 뜻이에요.'),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument()
})

test('오답을 고르면 오답 안내를 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(answer('dreams'))

  expect(screen.getByText('오답이에요')).toBeInTheDocument()
})

test('다음을 누르면 두 번째 문항으로 넘어간다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(answer('habits'))
  await user.click(screen.getByRole('button', { name: '다음' }))

  expect(screen.getByText('뜻 맞추기')).toBeInTheDocument()
  expect(screen.getByText('2/3')).toBeInTheDocument()
  expect(screen.queryByText('정답이에요')).not.toBeInTheDocument()
})

test('세 문항을 다 풀면 결과를 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(answer('habits'))
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(answer('형성하다'))
  await user.click(screen.getByRole('button', { name: '다음' }))
  await user.click(answer('한 번의 큰 결심으로'))
  await user.click(screen.getByRole('button', { name: '결과 보기' }))

  const result = screen.getByRole('region', { name: '퀴즈 결과' })
  expect(within(result).getByRole('heading', { name: '오늘의 문장 완료!' })).toBeInTheDocument()
  expect(within(result).getByText('3문제 중 2문제를 맞혔어요')).toBeInTheDocument()
  expect(within(result).getByText('+10 XP')).toBeInTheDocument()
  expect(within(result).getByRole('link', { name: '홈으로' })).toHaveAttribute('href', '/')
  expect(within(result).getByRole('link', { name: '문장 다시 보기' })).toHaveAttribute(
    'href',
    '/today-sentence',
  )
})
