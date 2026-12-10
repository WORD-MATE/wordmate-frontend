import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  completeStudySession,
  discardStudySession,
  getStudySession,
  startStudySession,
  submitStudyAnswer,
} from '@/api/study'
import TypingStudyPage from '@/pages/study/typing/TypingStudyPage'
import {
  choiceQuestions,
  makeCompletion,
  makeSession,
  typingQuestions,
} from '@/pages/study/studyTestFixtures'

vi.mock('@/api/study', () => ({
  getStudySession: vi.fn(),
  submitStudyAnswer: vi.fn(),
  completeStudySession: vi.fn(),
  discardStudySession: vi.fn(),
  startStudySession: vi.fn(),
}))

const session = makeSession('TYPING', typingQuestions)

const answerOf = (index: number) => choiceQuestions[index].card

beforeEach(() => {
  vi.mocked(getStudySession).mockResolvedValue(session)
  vi.mocked(discardStudySession).mockResolvedValue(undefined)
  vi.mocked(startStudySession).mockResolvedValue(session)
  vi.mocked(completeStudySession).mockResolvedValue(
    makeCompletion({ xp: { earned: 6, blockedReason: null, todayTotal: 6 } }),
  )
  vi.mocked(submitStudyAnswer).mockImplementation((_sessionId, body) => {
    const card = answerOf(body.index)
    return Promise.resolve({
      index: body.index,
      correct: body.typedAnswer === card?.meanings[0],
      correctAnswer: card,
      counted: true,
    })
  })
})

const renderPage = async () => {
  render(
    <MemoryRouter initialEntries={['/word-packs/pack-1/study/typing?session=session-1']}>
      <Routes>
        <Route path="/word-packs/:packId/study/typing" element={<TypingStudyPage />} />
        <Route path="/word-packs/:packId" element={<p>단어팩 상세</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByText('수능 필수 영단어 Day 12 · 직접 입력')
}

const input = () => screen.getByLabelText('뜻을 입력하세요')

test('문제와 입력 칸을 보여주고 확인은 비활성이다', async () => {
  await renderPage()

  expect(screen.getByText('뜻을 써 보세요')).toBeInTheDocument()
  expect(screen.getByText('abandon')).toBeInTheDocument()
  expect(screen.getByText('1/3')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '확인' })).toBeDisabled()
})

test('입력하면 확인이 활성된다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.type(input(), '버리다')

  expect(screen.getByRole('button', { name: '확인' })).toBeEnabled()
})

test('서버가 정답으로 채점하면 정답 피드백을 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.type(input(), '버리다, 포기하다')
  await user.click(screen.getByRole('button', { name: '확인' }))

  expect(submitStudyAnswer).toHaveBeenCalledWith(
    'session-1',
    expect.objectContaining({ index: 0, typedAnswer: '버리다, 포기하다' }),
  )
  expect(await screen.findByText('정답이에요')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument()
  expect(screen.queryByText(/^정답 /)).not.toBeInTheDocument()
})

test('오답이면 서버가 준 정답을 알려준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.type(input(), '정확한')
  await user.click(screen.getByRole('button', { name: '확인' }))

  expect(await screen.findByText('아쉬워요, 오답노트에 담았어요')).toBeInTheDocument()
  expect(screen.getByText('버리다, 포기하다')).toBeInTheDocument()
})

test('채점한 뒤에는 입력을 고칠 수 없다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.type(input(), '버리다, 포기하다')
  await user.click(screen.getByRole('button', { name: '확인' }))
  await screen.findByText('정답이에요')

  expect(input()).toHaveAttribute('readonly')
})

test('Enter로 확인하고 다시 Enter로 넘어간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.type(input(), '버리다, 포기하다')
  await user.keyboard('{Enter}')
  expect(await screen.findByText('정답이에요')).toBeInTheDocument()

  await user.keyboard('{Enter}')
  expect(screen.getByText('2/3')).toBeInTheDocument()
  expect(screen.getByText('accurate')).toBeInTheDocument()
  expect(input()).toHaveValue('')
})

test('빈 입력으로는 채점되지 않는다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.keyboard('{Enter}')

  expect(submitStudyAnswer).not.toHaveBeenCalled()
  expect(screen.getByText('1/3')).toBeInTheDocument()
})

test('마지막 문제까지 풀면 서버 결과를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  for (const typed of ['버리다, 포기하다', '정확한', '성취하다']) {
    await user.type(input(), typed)
    await user.click(screen.getByRole('button', { name: '확인' }))
    await user.click(await screen.findByRole('button', { name: '다음' }))
  }

  expect(await screen.findByRole('heading', { name: '아주 잘했어요!' })).toBeInTheDocument()

  const xp = screen.getByText('획득 XP').parentElement as HTMLElement
  expect(within(xp).getByRole('definition')).toHaveTextContent('+6')
})

test('푼 문항이 있을 때 그만하기를 누르면 학습을 남겨두고 단어팩으로 돌아간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.type(input(), '버리다, 포기하다')
  await user.click(screen.getByRole('button', { name: '확인' }))
  await screen.findByText('정답이에요')
  await user.click(screen.getByRole('button', { name: '학습 나가기' }))
  await user.click(screen.getByRole('button', { name: '그만하기' }))

  expect(discardStudySession).not.toHaveBeenCalled()
  expect(screen.getByText('단어팩 상세')).toBeInTheDocument()
})

test('답안 제출이 실패하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(submitStudyAnswer).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.type(input(), '버리다')
  await user.click(screen.getByRole('button', { name: '확인' }))

  expect(
    await screen.findByText('답안을 제출하지 못했어요. 다시 시도해주세요.'),
  ).toBeInTheDocument()
  expect(input()).not.toHaveAttribute('readonly')
})

test('세션 번호가 없으면 학습 설정으로 보낸다', async () => {
  render(
    <MemoryRouter initialEntries={['/word-packs/pack-1/study/typing']}>
      <Routes>
        <Route path="/word-packs/:packId/study/typing" element={<TypingStudyPage />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(screen.getByRole('heading', { name: '학습 정보가 없어요' })).toBeInTheDocument()
})
