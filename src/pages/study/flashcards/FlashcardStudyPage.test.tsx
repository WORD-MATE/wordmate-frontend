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
import FlashcardStudyPage from '@/pages/study/flashcards/FlashcardStudyPage'
import { makeCompletion, makeSession, plainQuestions } from '@/pages/study/studyTestFixtures'

vi.mock('@/api/study', () => ({
  getStudySession: vi.fn(),
  submitStudyAnswer: vi.fn(),
  completeStudySession: vi.fn(),
  discardStudySession: vi.fn(),
  startStudySession: vi.fn(),
}))

const session = makeSession('FLASHCARD', plainQuestions)

beforeEach(() => {
  vi.mocked(getStudySession).mockResolvedValue(session)
  vi.mocked(discardStudySession).mockResolvedValue(undefined)
  vi.mocked(startStudySession).mockResolvedValue(session)
  vi.mocked(completeStudySession).mockResolvedValue(
    makeCompletion({
      correctCount: 0,
      wrongCount: 0,
      accuracy: null,
      knownCount: 2,
      unknownCount: 1,
      xp: { earned: 0, blockedReason: null, todayTotal: 0 },
    }),
  )
  vi.mocked(submitStudyAnswer).mockImplementation((_sessionId, body) =>
    Promise.resolve({ index: body.index, correct: null, correctAnswer: null, counted: true }),
  )
})

const renderPage = async () => {
  render(
    <MemoryRouter initialEntries={['/word-packs/pack-1/study/flashcards?session=session-1']}>
      <Routes>
        <Route path="/word-packs/:packId/study/flashcards" element={<FlashcardStudyPage />} />
        <Route path="/word-packs/:packId" element={<p>단어팩 상세</p>} />
        <Route path="/word-packs/:packId/study" element={<p>학습 설정</p>} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByText('수능 필수 영단어 Day 12 · 플래시카드')
}

const answerKnown = () => screen.getByRole('button', { name: '알아요' })
const answerUnknown = () => screen.getByRole('button', { name: '몰라요' })

test('첫 카드와 진행 상황을 보여준다', async () => {
  await renderPage()

  expect(screen.getByText('1/3')).toBeInTheDocument()
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  expect(screen.getByRole('button', { name: 'abandon 카드 뒤집기' })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
})

test('카드를 눌러 뒤집는다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: 'abandon 카드 뒤집기' }))

  expect(screen.getByRole('button', { name: 'abandon 카드 뒤집기' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('Space로 뒤집고 방향키로 답한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.keyboard(' ')
  expect(screen.getByRole('button', { name: 'abandon 카드 뒤집기' })).toHaveAttribute(
    'aria-pressed',
    'true',
  )

  await user.keyboard('{ArrowRight}')
  expect(await screen.findByText('2/3')).toBeInTheDocument()
  expect(submitStudyAnswer).toHaveBeenCalledWith(
    'session-1',
    expect.objectContaining({ index: 0, known: true }),
  )

  await user.keyboard('{ArrowLeft}')
  expect(await screen.findByText('3/3')).toBeInTheDocument()
  expect(submitStudyAnswer).toHaveBeenCalledWith(
    'session-1',
    expect.objectContaining({ index: 1, known: false }),
  )
})

test('마지막 카드까지 답하면 서버 결과를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(answerKnown())
  await screen.findByText('2/3')
  await user.click(answerUnknown())
  await screen.findByText('3/3')
  await user.click(answerKnown())

  expect(await screen.findByRole('heading', { name: '조금만 더 하면 돼요' })).toBeInTheDocument()
  expect(screen.getByText('67')).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '푼 단어 3' })).toBeInTheDocument()

  const stats = screen.getByText('알아요').parentElement as HTMLElement
  expect(within(stats).getByRole('definition')).toHaveTextContent('2')
})

test('결과에서 몰라요만 보기로 거를 수 있다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(answerKnown())
  await screen.findByText('2/3')
  await user.click(answerUnknown())
  await screen.findByText('3/3')
  await user.click(answerKnown())
  await screen.findByRole('heading', { name: '푼 단어 3' })

  await user.click(screen.getByRole('checkbox', { name: /몰라요만/ }))

  expect(screen.getByText('accurate')).toBeInTheDocument()
  expect(screen.queryByText('abandon')).not.toBeInTheDocument()
})

test('다시 풀기를 누르면 학습 설정으로 돌아간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(answerKnown())
  await screen.findByText('2/3')
  await user.click(answerKnown())
  await screen.findByText('3/3')
  await user.click(answerKnown())
  await screen.findByRole('heading', { name: '푼 단어 3' })

  await user.click(screen.getByRole('button', { name: '다시 풀기' }))

  expect(screen.getByText('학습 설정')).toBeInTheDocument()
})

test('나가기를 누르면 멈춤 모달을 띄우고 이어하기로 닫는다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '학습 나가기' }))

  const dialog = screen.getByRole('dialog', { name: '학습을 멈출까요?' })
  expect(within(dialog).getByText(/지금까지 푼 0문항은 저장돼요/)).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: '이어하기' }))

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('푼 카드가 있을 때 그만하기를 누르면 학습을 남겨두고 단어팩으로 돌아간다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(answerKnown())
  await screen.findByText('2/3')
  await user.click(screen.getByRole('button', { name: '학습 나가기' }))
  await user.click(screen.getByRole('button', { name: '그만하기' }))

  expect(discardStudySession).not.toHaveBeenCalled()
  expect(screen.getByText('단어팩 상세')).toBeInTheDocument()
})

test('푼 카드가 없을 때 그만하기를 누르면 학습을 버린다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '학습 나가기' }))
  await user.click(screen.getByRole('button', { name: '그만하기' }))

  expect(discardStudySession).toHaveBeenCalledWith('session-1')
  expect(screen.getByText('단어팩 상세')).toBeInTheDocument()
})

test('결과를 저장하지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(submitStudyAnswer).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.click(answerKnown())

  expect(
    await screen.findByText('결과를 저장하지 못했어요. 다시 시도해주세요.'),
  ).toBeInTheDocument()
  expect(screen.getByText('1/3')).toBeInTheDocument()
})
