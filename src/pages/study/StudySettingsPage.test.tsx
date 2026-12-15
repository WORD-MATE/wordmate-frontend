import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { getPack, type PackDetail } from '@/api/packs'
import { getStudySession, startStudySession, type StudySessionDetail } from '@/api/study'
import { ApiError } from '@/lib/apiError'
import StudySettingsPage from '@/pages/study/StudySettingsPage'

vi.mock('@/api/packs', () => ({ getPack: vi.fn() }))
vi.mock('@/api/study', async () => {
  const actual = await vi.importActual<typeof import('@/api/study')>('@/api/study')
  return { ...actual, startStudySession: vi.fn(), getStudySession: vi.fn() }
})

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

const packDetail: PackDetail = {
  packId: 'pack-1',
  type: 'DEFAULT',
  name: '수능 필수 영단어 Day 12',
  description: '고2 수준 핵심 어휘 24개',
  categoryId: 'suneung',
  wordCount: 24,
  progress: { studied: 14, total: 24 },
  lastStudiedAt: null,
  shared: false,
  editable: false,
  memoryStatusCount: { NEW: 8, LEARNING: 6, MEMORIZED: 10 },
  share: null,
}

const session: StudySessionDetail = {
  sessionId: 'session-1',
  source: 'PACK',
  pack: { packId: 'pack-1', name: packDetail.name },
  mode: 'CHOICE',
  direction: 'EN_TO_KO',
  status: 'IN_PROGRESS',
  startedAt: '2026-11-08T10:00:00.000Z',
  questions: [],
  answers: [],
}

beforeEach(() => {
  location.pathname = ''
  vi.mocked(getPack).mockResolvedValue(packDetail)
  vi.mocked(startStudySession).mockResolvedValue(session)
  vi.mocked(getStudySession).mockResolvedValue(session)
})

const renderPage = async (packId = 'pack-1') => {
  render(
    <MemoryRouter initialEntries={[`/word-packs/${packId}/study`]}>
      <Routes>
        <Route path="/word-packs/:packId/study" element={<StudySettingsPage />} />
      </Routes>
    </MemoryRouter>,
  )
  await screen.findByRole('heading', { name: '학습 설정' })
}

const summaryValue = (term: string) =>
  within(screen.getByText(term).parentElement as HTMLElement).getByRole('definition').textContent

test('기본값으로 4지선다 · 영어 → 한국어 · 10문항을 보여준다', async () => {
  await renderPage()

  expect(screen.getByText('수능 필수 영단어 Day 12 · 24단어')).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: /4지선다/ })).toHaveAttribute('aria-checked', 'true')
  expect(screen.getByRole('radio', { name: '영어 보고 뜻 맞히기' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  expect(screen.getByRole('radio', { name: '10문항' })).toHaveAttribute('aria-checked', 'true')

  expect(summaryValue('방식')).toBe('4지선다')
  expect(summaryValue('방향')).toBe('영어 → 한국어')
  expect(summaryValue('문항')).toBe('10문항 · 섞어서')
  expect(summaryValue('예상 시간')).toBe('약 1분')
  expect(summaryValue('최대 XP')).toBe('+10 XP')
  expect(screen.getByRole('button', { name: '10문항 시작하기' })).toBeEnabled()
})

test('학습 방식을 바꾸면 요약의 방식과 최대 XP가 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: /직접 입력/ }))

  expect(summaryValue('방식')).toBe('직접 입력')
  expect(summaryValue('최대 XP')).toBe('+20 XP')
})

test('플래시카드는 XP 없음으로 표시한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: /플래시카드/ }))

  expect(summaryValue('최대 XP')).toBe('XP 없음')
})

test('전체를 고르면 문항 수와 예상 시간, 버튼 라벨이 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '전체 24' }))

  expect(summaryValue('문항')).toBe('24문항 · 섞어서')
  expect(summaryValue('예상 시간')).toBe('약 3분')
  expect(screen.getByRole('button', { name: '24문항 시작하기' })).toBeInTheDocument()
})

test('순서 섞기를 끄면 순서대로로 바뀐다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const shuffle = screen.getByRole('checkbox', { name: /순서 섞기/ })
  expect(shuffle).toBeChecked()

  await user.click(shuffle)

  expect(shuffle).not.toBeChecked()
  expect(summaryValue('문항')).toBe('10문항 · 순서대로')
})

test('시작하기를 누르면 서버에 학습을 만들고 학습 화면으로 보낸다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '10문항 시작하기' }))

  expect(startStudySession).toHaveBeenCalledWith({
    source: 'PACK',
    packId: 'pack-1',
    mode: 'CHOICE',
    direction: 'EN_TO_KO',
    questionCount: 10,
    shuffle: true,
    force: false,
  })
  expect(location.pathname).toBe('/word-packs/pack-1/study/multiple-choice?session=session-1')
})

test('이어할 학습이 있으면 이어서 풀기와 새로 시작을 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(startStudySession).mockRejectedValueOnce(
    new ApiError(409, {
      code: 'STUDY_SESSION_EXISTS',
      message: '이어할 학습이 있어요',
      detail: { sessionId: 'session-old' },
    }),
  )
  await renderPage()

  await user.click(screen.getByRole('button', { name: '10문항 시작하기' }))
  await screen.findByText('이 단어팩에 이어할 학습이 있어요')

  await user.click(screen.getByRole('button', { name: '이어서 풀기' }))

  expect(getStudySession).toHaveBeenCalledWith('session-old')
})

test('새로 시작을 누르면 force로 다시 시작한다', async () => {
  const user = userEvent.setup()
  vi.mocked(startStudySession).mockRejectedValueOnce(
    new ApiError(409, {
      code: 'STUDY_SESSION_EXISTS',
      message: '이어할 학습이 있어요',
      detail: { sessionId: 'session-old' },
    }),
  )
  await renderPage()

  await user.click(screen.getByRole('button', { name: '10문항 시작하기' }))
  await user.click(await screen.findByRole('button', { name: '새로 시작' }))

  expect(vi.mocked(startStudySession).mock.calls[1][0]).toMatchObject({ force: true })
})

test('학습을 시작하지 못하면 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(startStudySession).mockRejectedValue(new Error('boom'))
  await renderPage()

  await user.click(screen.getByRole('button', { name: '10문항 시작하기' }))

  expect(
    await screen.findByText('학습을 시작하지 못했어요. 잠시 뒤 다시 시도해주세요.'),
  ).toBeInTheDocument()
})

test('없는 단어팩이면 빈 상태를 보여준다', async () => {
  vi.mocked(getPack).mockRejectedValue(new Error('not found'))
  render(
    <MemoryRouter initialEntries={['/word-packs/unknown-pack/study']}>
      <Routes>
        <Route path="/word-packs/:packId/study" element={<StudySettingsPage />} />
      </Routes>
    </MemoryRouter>,
  )

  expect(
    await screen.findByRole('heading', { name: '단어팩을 찾을 수 없어요' }),
  ).toBeInTheDocument()
})

test('방향 축에서 화살표 키로 선택을 옮긴다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const selected = screen.getByRole('radio', { name: '영어 보고 뜻 맞히기' })
  selected.focus()
  await user.keyboard('{ArrowRight}')

  const next = screen.getByRole('radio', { name: '뜻 보고 영어 맞히기' })
  expect(next).toHaveAttribute('aria-checked', 'true')
  expect(next).toHaveFocus()
  expect(summaryValue('방향')).toBe('한국어 → 영어')
})

test('학습 방식 축에서 화살표 키로 선택을 옮긴다', async () => {
  const user = userEvent.setup()
  await renderPage()

  screen.getByRole('radio', { name: /4지선다/ }).focus()
  await user.keyboard('{ArrowLeft}')

  expect(screen.getByRole('radio', { name: /플래시카드/ })).toHaveAttribute('aria-checked', 'true')
  expect(summaryValue('방식')).toBe('플래시카드')
})

test('선택된 항목만 탭 순서에 들어간다', async () => {
  await renderPage()

  expect(screen.getByRole('radio', { name: '10문항' })).toHaveAttribute('tabindex', '0')
  expect(screen.getByRole('radio', { name: '20문항' })).toHaveAttribute('tabindex', '-1')
  expect(screen.getByRole('radio', { name: '전체 24' })).toHaveAttribute('tabindex', '-1')
})
