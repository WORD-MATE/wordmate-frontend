import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { getRecord, type RecordDetail } from '@/api/records'
import { startStudySession, type StudySessionDetail } from '@/api/study'
import SessionDetailPage from '@/pages/study-log/SessionDetailPage'
import { paths } from '@/routes/paths'

vi.mock('@/api/records', () => ({ getRecord: vi.fn() }))
vi.mock('@/api/study', () => ({ startStudySession: vi.fn() }))

const location = { pathname: '' }

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => (to: string) => {
      location.pathname = to
    },
  }
})

const detail: RecordDetail = {
  recordId: 'record-1',
  pack: { packId: 'pack-1', name: '수능 필수 영단어 Day 12' },
  source: 'PACK',
  mode: 'CHOICE',
  direction: 'EN_TO_KO',
  correctCount: 3,
  wrongCount: 1,
  accuracy: 75,
  completedAt: '2026-11-08T16:40:00.000Z',
  knownCount: null,
  unknownCount: null,
  items: [
    {
      index: 0,
      wordId: 'w-1',
      english: 'abandon',
      meanings: ['버리다, 포기하다'],
      correct: true,
      known: null,
      userAnswer: null,
    },
    {
      index: 1,
      wordId: 'w-2',
      english: 'accurate',
      meanings: ['정확한'],
      correct: false,
      known: null,
      userAnswer: '버리다',
    },
    {
      index: 2,
      wordId: 'w-3',
      english: 'achieve',
      meanings: ['성취하다'],
      correct: true,
      known: null,
      userAnswer: null,
    },
    {
      index: 3,
      wordId: 'w-4',
      english: 'adapt',
      meanings: ['적응하다'],
      correct: true,
      known: null,
      userAnswer: null,
    },
  ],
}

const session: StudySessionDetail = {
  sessionId: 'session-9',
  source: 'RECORD_WRONG',
  pack: { packId: 'pack-1', name: '수능 필수 영단어 Day 12' },
  mode: 'CHOICE',
  direction: 'EN_TO_KO',
  status: 'IN_PROGRESS',
  startedAt: '2026-11-08T17:00:00.000Z',
  questions: [],
  answers: [],
}

beforeEach(() => {
  location.pathname = ''
  vi.mocked(getRecord).mockResolvedValue(detail)
  vi.mocked(startStudySession).mockResolvedValue(session)
})

const renderPage = async (recordId = 'record-1') => {
  render(
    <MemoryRouter initialEntries={[`/study-log/${recordId}`]}>
      <Routes>
        <Route path={paths.studyLogSession} element={<SessionDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { name: '수능 필수 영단어 Day 12' })
}

const wordList = () => screen.getByRole('region', { name: '푼 단어' })

test('기록 정보와 푼 단어 목록을 보여준다', async () => {
  await renderPage()

  expect(getRecord).toHaveBeenCalledWith('record-1')
  expect(screen.getByText(/4지선다 · 영→한 · 11월/)).toBeInTheDocument()

  const list = wordList()
  expect(within(list).getByRole('heading', { name: '푼 단어 4' })).toBeInTheDocument()
  expect(within(list).getAllByRole('listitem')).toHaveLength(4)
  expect(within(list).getByText('abandon')).toBeInTheDocument()
  expect(within(list).getByText('버리다, 포기하다')).toBeInTheDocument()
})

test('틀린 단어만 켜면 오답만 남는다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: '틀린 단어만' }))

  const list = wordList()
  const items = within(list).getAllByRole('listitem')
  expect(items).toHaveLength(1)
  expect(within(list).getByText('accurate')).toBeInTheDocument()
  expect(within(list).queryByText('abandon')).not.toBeInTheDocument()
  expect(within(items[0]).getByRole('img', { name: '오답' })).toBeInTheDocument()
})

test('결과 카드에 정답률과 정답·오답 수를 보여준다', async () => {
  await renderPage()

  const result = screen.getByRole('region', { name: '결과' })
  expect(within(result).getByText('75')).toBeInTheDocument()
  expect(within(result).getByText('3개')).toBeInTheDocument()
  expect(within(result).getByText('1개')).toBeInTheDocument()
  expect(within(result).getByRole('link', { name: '오답노트에서 보기' })).toHaveAttribute(
    'href',
    '/wrong-notes',
  )
})

test('틀린 단어 다시 풀기는 그 기록으로 새 학습을 만든다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '틀린 1개 다시 풀기' }))

  expect(startStudySession).toHaveBeenCalledWith({
    source: 'RECORD_WRONG',
    recordId: 'record-1',
    mode: 'CHOICE',
    direction: 'EN_TO_KO',
    shuffle: true,
    force: true,
  })
  expect(location.pathname).toBe('/word-packs/pack-1/study/multiple-choice?session=session-9')
})

test('같은 설정으로 다시 풀기는 같은 단어팩으로 새 학습을 만든다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '같은 설정으로 다시 풀기' }))

  expect(startStudySession).toHaveBeenCalledWith({
    source: 'PACK',
    packId: 'pack-1',
    mode: 'CHOICE',
    direction: 'EN_TO_KO',
    shuffle: true,
    force: true,
  })
})

test('학습을 시작하지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(startStudySession).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.click(screen.getByRole('button', { name: '같은 설정으로 다시 풀기' }))

  expect(
    await screen.findByText('학습을 시작하지 못했어요. 잠시 뒤 다시 시도해주세요.'),
  ).toBeInTheDocument()
})

test('없는 기록이면 안내를 보여준다', async () => {
  vi.mocked(getRecord).mockRejectedValue(new Error('not found'))
  render(
    <MemoryRouter initialEntries={['/study-log/record-999']}>
      <Routes>
        <Route path={paths.studyLogSession} element={<SessionDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(
    await screen.findByRole('heading', { name: '풀이 기록을 찾을 수 없어요' }),
  ).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '학습 기록으로' })).toHaveAttribute('href', '/study-log')
})
