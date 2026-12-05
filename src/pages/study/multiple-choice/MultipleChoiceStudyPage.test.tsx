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
import MultipleChoiceStudyPage from '@/pages/study/multiple-choice/MultipleChoiceStudyPage'
import { choiceQuestions, makeCompletion, makeSession } from '@/pages/study/studyTestFixtures'

vi.mock('@/api/study', () => ({
  getStudySession: vi.fn(),
  submitStudyAnswer: vi.fn(),
  completeStudySession: vi.fn(),
  discardStudySession: vi.fn(),
  startStudySession: vi.fn(),
}))

const session = makeSession('CHOICE', choiceQuestions)

beforeEach(() => {
  vi.mocked(getStudySession).mockResolvedValue(session)
  vi.mocked(discardStudySession).mockResolvedValue(undefined)
  vi.mocked(completeStudySession).mockResolvedValue(makeCompletion())
  vi.mocked(startStudySession).mockResolvedValue(session)
  vi.mocked(submitStudyAnswer).mockImplementation((_sessionId, body) => {
    const question = choiceQuestions[body.index]
    return Promise.resolve({
      index: body.index,
      correct: body.choiceIndex === question.answerIndex,
      correctAnswer: question.card,
      counted: true,
    })
  })
})

const renderPage = async (search = '?session=session-1') => {
  render(
    <MemoryRouter initialEntries={[`/word-packs/pack-1/study/multiple-choice${search}`]}>
      <Routes>
        <Route
          path="/word-packs/:packId/study/multiple-choice"
          element={<MultipleChoiceStudyPage />}
        />
        <Route path="/word-packs/:packId" element={<p>단어팩 상세</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByText('수능 필수 영단어 Day 12 · 4지선다')
}

const choices = () => screen.getAllByRole('button', { name: /^\d/ })

const pick = async (user: ReturnType<typeof userEvent.setup>, index: number) => {
  await user.click(choices()[index])
}

test('서버가 만든 문제와 보기 4개를 보여준다', async () => {
  await renderPage()

  expect(screen.getByText('알맞은 뜻을 고르세요')).toBeInTheDocument()
  expect(screen.getByText('abandon')).toBeInTheDocument()
  expect(choices()).toHaveLength(4)
  expect(screen.getByText('1/3')).toBeInTheDocument()
})

test('정답을 고르면 서버에 제출하고 정답 피드백을 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await pick(user, 0)

  expect(submitStudyAnswer).toHaveBeenCalledWith(
    'session-1',
    expect.objectContaining({ index: 0, choiceIndex: 0 }),
  )
  expect(await screen.findByText('정답이에요')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다음' })).toBeInTheDocument()
})

test('오답을 고르면 정답을 함께 알려준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await pick(user, 1)

  expect(await screen.findByText('아쉬워요, 오답노트에 담았어요')).toBeInTheDocument()
  expect(screen.getByText('정답 버리다, 포기하다')).toBeInTheDocument()
  expect(screen.getAllByRole('img', { name: '정답' })).toHaveLength(1)
  expect(screen.getAllByRole('img', { name: '오답' })).toHaveLength(1)
})

test('답한 뒤에는 보기를 더 고를 수 없다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await pick(user, 0)
  await screen.findByText('정답이에요')

  choices().forEach((button) => expect(button).toBeDisabled())
})

test('숫자 키로 고르고 Enter로 넘어간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.keyboard('1')
  expect(await screen.findByRole('button', { name: '다음' })).toBeInTheDocument()

  await user.keyboard('{Enter}')
  expect(screen.getByText('2/3')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '다음' })).not.toBeInTheDocument()
})

test('마지막 문제까지 풀면 서버 결과를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  for (const answerIndex of [0, 1, 2]) {
    await pick(user, answerIndex)
    await user.click(await screen.findByRole('button', { name: '다음' }))
  }

  expect(await screen.findByRole('heading', { name: '아주 잘했어요!' })).toBeInTheDocument()
  expect(completeStudySession).toHaveBeenCalledWith('session-1', 'FINISHED')
  expect(screen.getByText('100')).toBeInTheDocument()

  const xp = screen.getByText('획득 XP').parentElement as HTMLElement
  expect(within(xp).getByRole('definition')).toHaveTextContent('+3')
  expect(screen.queryByRole('button', { name: '틀린 단어만 풀기' })).not.toBeInTheDocument()
})

test('틀린 문제가 있으면 틀린 단어만 풀기로 새 학습을 만든다', async () => {
  const user = userEvent.setup()
  vi.mocked(completeStudySession).mockResolvedValue(
    makeCompletion({
      correctCount: 2,
      wrongCount: 1,
      accuracy: 67,
      xp: { earned: 2, blockedReason: null, todayTotal: 2 },
    }),
  )
  await renderPage()

  for (const answerIndex of [1, 1, 2]) {
    await pick(user, answerIndex)
    await user.click(await screen.findByRole('button', { name: '다음' }))
  }

  expect(await screen.findByText(/틀린 1개는 오답노트에 담았어요/)).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '틀린 단어만 풀기' }))

  expect(startStudySession).toHaveBeenCalledWith({
    source: 'RECORD_WRONG',
    recordId: 'record-1',
    mode: 'CHOICE',
    direction: 'EN_TO_KO',
    shuffle: true,
    force: true,
  })
})

test('답안 제출이 실패하면 안내를 보여주고 다시 고를 수 있다', async () => {
  const user = userEvent.setup()
  vi.mocked(submitStudyAnswer).mockRejectedValue(new Error('boom'))
  await renderPage()

  await pick(user, 0)

  expect(
    await screen.findByText('답안을 제출하지 못했어요. 다시 선택해주세요.'),
  ).toBeInTheDocument()
  expect(choices()[0]).toBeEnabled()
})

test('푼 문항이 없을 때 그만하기를 누르면 학습을 버리고 단어팩으로 돌아간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '학습 나가기' }))
  await user.click(screen.getByRole('button', { name: '그만하기' }))

  expect(discardStudySession).toHaveBeenCalledWith('session-1')
  expect(screen.getByText('단어팩 상세')).toBeInTheDocument()
})

test('푼 문항이 있을 때 그만하기를 누르면 학습을 남겨두고 단어팩으로 돌아간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await pick(user, 0)
  await screen.findByText('정답이에요')
  await user.click(screen.getByRole('button', { name: '학습 나가기' }))
  await user.click(screen.getByRole('button', { name: '그만하기' }))

  expect(discardStudySession).not.toHaveBeenCalled()
  expect(screen.getByText('단어팩 상세')).toBeInTheDocument()
})

test('세션 번호가 없으면 학습 설정으로 보낸다', async () => {
  render(
    <MemoryRouter initialEntries={['/word-packs/pack-1/study/multiple-choice']}>
      <Routes>
        <Route
          path="/word-packs/:packId/study/multiple-choice"
          element={<MultipleChoiceStudyPage />}
        />
      </Routes>
    </MemoryRouter>,
  )

  expect(screen.getByRole('heading', { name: '학습 정보가 없어요' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '학습 설정으로' })).toHaveAttribute(
    'href',
    '/word-packs/pack-1/study',
  )
})

test('학습을 불러오지 못하면 안내를 보여준다', async () => {
  vi.mocked(getStudySession).mockRejectedValue(new Error('not found'))
  render(
    <MemoryRouter initialEntries={['/word-packs/pack-1/study/multiple-choice?session=gone']}>
      <Routes>
        <Route
          path="/word-packs/:packId/study/multiple-choice"
          element={<MultipleChoiceStudyPage />}
        />
      </Routes>
    </MemoryRouter>,
  )

  expect(await screen.findByRole('heading', { name: '학습을 찾을 수 없어요' })).toBeInTheDocument()
})
