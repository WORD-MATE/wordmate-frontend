import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { getRecords, type RecordSummary } from '@/api/records'
import { getStatsSummary, getStreak, getStudyCalendar, type StatsSummary } from '@/api/stats'
import type { StatsPeriod } from '@/api/types'
import StudyLogPage from '@/pages/study-log/StudyLogPage'

vi.mock('@/api/records', () => ({ getRecords: vi.fn() }))
vi.mock('@/api/stats', () => ({
  getStatsSummary: vi.fn(),
  getStreak: vi.fn(),
  getStudyCalendar: vi.fn(),
}))

const record = (overrides: Partial<RecordSummary> = {}): RecordSummary => ({
  recordId: 'record-1',
  pack: { packId: 'pack-1', name: '수능 필수 영단어 Day 12' },
  source: 'PACK',
  mode: 'CHOICE',
  direction: 'EN_TO_KO',
  correctCount: 17,
  wrongCount: 3,
  accuracy: 85,
  completedAt: '2026-11-08T16:40:00.000Z',
  ...overrides,
})

const summaryFor = (period: StatsPeriod): StatsSummary =>
  period === 'WEEK'
    ? {
        period,
        studiedWordCount: 150,
        solvedCount: 212,
        correctCount: 174,
        accuracy: 82.1,
        series: [
          { date: '2026-11-02', solvedCount: 32, accuracy: 80 },
          { date: '2026-11-03', solvedCount: 18, accuracy: 70 },
          { date: '2026-11-04', solvedCount: 0, accuracy: null },
          { date: '2026-11-05', solvedCount: 40, accuracy: 90 },
          { date: '2026-11-06', solvedCount: 24, accuracy: 75 },
          { date: '2026-11-07', solvedCount: 36, accuracy: 85 },
          { date: '2026-11-08', solvedCount: 0, accuracy: null },
        ],
      }
    : {
        period,
        studiedWordCount: 36,
        solvedCount: 48,
        correctCount: 42,
        accuracy: 87.5,
        series: [{ date: '2026-11-08', solvedCount: 48, accuracy: 87.5 }],
      }

const now = new Date()
const monthKeyOf = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
const thisMonth = monthKeyOf(now)
const previousMonth = monthKeyOf(new Date(now.getFullYear(), now.getMonth() - 1, 1))

beforeEach(() => {
  vi.mocked(getStatsSummary).mockImplementation((period) => Promise.resolve(summaryFor(period)))
  vi.mocked(getStreak).mockResolvedValue({ current: 4, best: 123, todayDone: true })
  vi.mocked(getStudyCalendar).mockImplementation((month) =>
    Promise.resolve({
      month,
      days:
        month === thisMonth
          ? [
              { date: `${thisMonth}-01`, solvedCount: 10 },
              { date: `${thisMonth}-02`, solvedCount: 10 },
              { date: `${thisMonth}-03`, solvedCount: 10 },
              { date: `${thisMonth}-04`, solvedCount: 0 },
            ]
          : month === previousMonth
            ? [{ date: `${previousMonth}-02`, solvedCount: 4 }]
            : [],
    }),
  )
  vi.mocked(getRecords).mockResolvedValue({
    items: [
      record(),
      record({
        recordId: 'record-2',
        mode: 'TYPING',
        pack: { packId: null, name: null },
        source: 'WRONG_NOTE',
        correctCount: 9,
        wrongCount: 6,
        accuracy: 60,
        direction: 'KO_TO_EN',
      }),
    ],
    nextCursor: null,
  })
})

const renderPage = async () => {
  render(
    <MemoryRouter>
      <StudyLogPage />
    </MemoryRouter>,
  )
  await screen.findByText('수능 필수 영단어 Day 12')
}

const summaryCard = () => screen.getByRole('region', { name: '학습 요약' })

test('주간 학습 요약과 최근 풀이 기록을 보여준다', async () => {
  await renderPage()

  const card = summaryCard()
  expect(within(card).getByText('150')).toBeInTheDocument()
  expect(within(card).getByText('212')).toBeInTheDocument()
  expect(within(card).getByText('82.1')).toBeInTheDocument()

  const sessions = screen.getByRole('region', { name: '최근 풀이 기록' })
  expect(within(sessions).getAllByRole('listitem')).toHaveLength(2)
  expect(within(sessions).getByText('85%')).toBeInTheDocument()
  expect(within(sessions).getByText('17/20 정답 · 영→한')).toBeInTheDocument()
  expect(within(sessions).getByText('오답노트')).toBeInTheDocument()
})

test('기간 탭을 바꾸면 그 기간의 지표를 불러온다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '오늘' }))

  expect(getStatsSummary).toHaveBeenCalledWith('TODAY')
  expect(await within(summaryCard()).findByText('36')).toBeInTheDocument()
  expect(within(summaryCard()).getByText('87.5')).toBeInTheDocument()
})

test('풀이 기록 카드는 상세로 연결한다', async () => {
  await renderPage()

  expect(screen.getByRole('link', { name: /수능 필수 영단어 Day 12/ })).toHaveAttribute(
    'href',
    '/study-log/record-1',
  )
})

test('이번 주 학습량 막대를 요일별로 보여준다', async () => {
  await renderPage()

  const chart = screen.getByRole('region', { name: '이번 주 학습량' })
  const bars = await within(chart).findAllByRole('listitem')

  expect(bars).toHaveLength(7)
  expect(bars[0]).toHaveAccessibleName('월요일 32개')
  expect(bars[5]).toHaveAccessibleName('토요일 36개')
})

test('학습 캘린더에서 연속 학습일과 학습한 날을 보여주고 이전 달로 이동한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const calendar = screen.getByRole('region', { name: '학습 캘린더' })
  expect(await within(calendar).findByText('4일 연속 학습 중')).toBeInTheDocument()
  expect(within(calendar).getByText('최장 기록 123일')).toBeInTheDocument()
  expect(within(calendar).getByText('· 3일 학습')).toBeInTheDocument()

  await user.click(within(calendar).getByRole('button', { name: '이전 달' }))

  expect(await within(calendar).findByText('· 1일 학습')).toBeInTheDocument()
  expect(within(calendar).getByRole('button', { name: '다음 달' })).toBeEnabled()
})

test('풀이 기록을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(getRecords).mockRejectedValue(new Error('boom'))
  render(
    <MemoryRouter>
      <StudyLogPage />
    </MemoryRouter>,
  )

  const retry = await screen.findByRole('button', { name: '다시 시도' })
  vi.mocked(getRecords).mockResolvedValue({ items: [record()], nextCursor: null })
  await user.click(retry)

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
})

test('풀이 기록이 없으면 빈 상태를 보여준다', async () => {
  vi.mocked(getRecords).mockResolvedValue({ items: [], nextCursor: null })
  render(
    <MemoryRouter>
      <StudyLogPage />
    </MemoryRouter>,
  )

  expect(await screen.findByText('아직 풀이 기록이 없어요')).toBeInTheDocument()
})
