import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import {
  completePractice,
  completeTodayChallenge,
  getTodayChallenge,
  startPractice,
  startTodayChallenge,
} from '@/api/battles'
import SoloRunPage from '@/pages/battle/solo/SoloRunPage'
import { paths } from '@/routes/paths'

vi.mock('@/api/battles', () => ({
  startPractice: vi.fn(),
  completePractice: vi.fn(),
  getTodayChallenge: vi.fn(),
  startTodayChallenge: vi.fn(),
  completeTodayChallenge: vi.fn(),
}))

const practiceQuestions = [
  { index: 0, prompt: '버리다, 포기하다', choices: ['abandon', 'adapt'], answerIndex: 0 },
  { index: 1, prompt: '정확한', choices: ['accurate', 'apparent'], answerIndex: 0 },
]

beforeEach(() => {
  vi.mocked(startPractice).mockResolvedValue({
    practiceId: 'practice-1',
    questions: practiceQuestions,
  })
  vi.mocked(completePractice).mockResolvedValue({ score: 180, correctCount: 2, total: 2 })
  vi.mocked(getTodayChallenge).mockResolvedValue({
    date: '2026-11-08',
    questionCount: 2,
    timeLimitSec: 10,
    participated: false,
    myResult: null,
  })
  vi.mocked(startTodayChallenge).mockResolvedValue({
    attemptId: 'attempt-1',
    questions: practiceQuestions.map(({ index, prompt, choices }) => ({ index, prompt, choices })),
  })
  vi.mocked(completeTodayChallenge).mockResolvedValue({
    score: 200,
    correctCount: 2,
    total: 2,
    results: [
      { index: 0, correct: true, answerIndex: 0 },
      { index: 1, correct: true, answerIndex: 0 },
    ],
    xp: { earned: 20, blockedReason: null, todayTotal: 20 },
  })
})

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={paths.battleSolo} element={<SoloRunPage />} />
      </Routes>
    </MemoryRouter>,
  )

const practicePath = '/battle/solo/practice?packId=pack-1&type=KO_TO_EN_CHOICE&count=10&sec=10'

test('연습 모드는 받은 설정으로 세션을 만들고 첫 문항을 보여준다', async () => {
  renderAt(practicePath)

  expect(await screen.findByText('버리다, 포기하다')).toBeInTheDocument()
  expect(startPractice).toHaveBeenCalledWith({
    packId: 'pack-1',
    questionType: 'KO_TO_EN_CHOICE',
    questionCount: 10,
    timeLimitSec: 10,
  })
  expect(screen.getByText('Q1/2')).toBeInTheDocument()
  expect(screen.getByText('알맞은 영어를 고르세요')).toBeInTheDocument()
})

test('연습 모드는 다 풀면 답안을 보내고 결과를 보여준다', async () => {
  const user = userEvent.setup()
  renderAt(practicePath)

  await user.click(await screen.findByRole('button', { name: /abandon/ }))
  await user.click(await screen.findByRole('button', { name: /accurate/ }))

  const result = await screen.findByRole('region', { name: '결과' })
  expect(result).toHaveTextContent('전부 맞혔어요')
  expect(result).toHaveTextContent('180')
  expect(result).toHaveTextContent('연습 모드는 XP가 쌓이지 않아요')
  expect(vi.mocked(completePractice).mock.calls[0][0]).toBe('practice-1')
  expect(vi.mocked(completePractice).mock.calls[0][1]).toHaveLength(2)
})

test('연습 설정이 없으면 안내를 보여준다', () => {
  renderAt('/battle/solo/practice')

  expect(screen.getByRole('heading', { name: '연습 설정을 다시 골라 주세요' })).toBeInTheDocument()
})

test('연습을 시작하지 못하면 다시 시도 버튼을 보여준다', async () => {
  vi.mocked(startPractice).mockRejectedValue(new Error('boom'))
  renderAt(practicePath)

  expect(await screen.findByText('연습을 시작하지 못했어요.')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '다시 시도' })).toBeInTheDocument()
})

test('오늘의 챌린지는 안내를 먼저 보여준다', async () => {
  renderAt('/battle/solo/challenge')

  expect(await screen.findByText('모두 같은 2문제 · 문항당 10초 · 하루 1회')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '시작하기' })).toBeEnabled()
})

test('이미 참여한 날에는 결과를 보여주고 시작할 수 없다', async () => {
  vi.mocked(getTodayChallenge).mockResolvedValue({
    date: '2026-11-08',
    questionCount: 2,
    timeLimitSec: 10,
    participated: true,
    myResult: { score: 200, correctCount: 2, xp: 20 },
  })
  renderAt('/battle/solo/challenge')

  expect(
    await screen.findByText('오늘은 이미 참여했어요 · 200점 · 2/2 정답 · +20 XP'),
  ).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '오늘은 참여를 마쳤어요' })).toBeDisabled()
})

test('챌린지를 다 풀면 점수와 XP를 보여준다', async () => {
  const user = userEvent.setup()
  renderAt('/battle/solo/challenge')

  await user.click(await screen.findByRole('button', { name: '시작하기' }))
  await user.click(await screen.findByRole('button', { name: /abandon/ }))
  await user.click(await screen.findByRole('button', { name: /accurate/ }))

  const result = await screen.findByRole('region', { name: '결과' })
  expect(result).toHaveTextContent('전부 맞혔어요')
  expect(result).toHaveTextContent('200')
  expect(result).toHaveTextContent('+20 XP')
  expect(vi.mocked(completeTodayChallenge).mock.calls[0][0]).toBe('attempt-1')
})

test('챌린지를 시작하지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(startTodayChallenge).mockRejectedValue(new Error('boom'))
  renderAt('/battle/solo/challenge')

  await user.click(await screen.findByRole('button', { name: '시작하기' }))

  expect(
    await screen.findByText('챌린지를 시작하지 못했어요. 잠시 뒤 다시 시도해 주세요.'),
  ).toBeInTheDocument()
})

test('결과를 저장하지 못하면 다시 보내기로 재시도한다', async () => {
  const user = userEvent.setup()
  vi.mocked(completePractice).mockRejectedValueOnce(new Error('boom'))
  renderAt(practicePath)

  await user.click(await screen.findByRole('button', { name: /abandon/ }))
  await user.click(await screen.findByRole('button', { name: /accurate/ }))

  const retry = await screen.findByRole('button', { name: '결과 다시 보내기' })
  await user.click(retry)

  const result = await screen.findByRole('region', { name: '결과' })
  expect(result).toHaveTextContent('180')
  expect(completePractice).toHaveBeenCalledTimes(2)
})
