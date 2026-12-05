import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import WrongNotesPage from '@/pages/wrong-notes/WrongNotesPage'

type Note = {
  wrongNoteId: string
  english: string
  meanings: string[]
  questionType: 'EN_TO_KO_CHOICE' | 'KO_TO_EN_CHOICE' | 'EN_TO_KO_TYPING' | 'KO_TO_EN_TYPING'
  source: 'STUDY' | 'BATTLE' | 'MORNING'
  wrongCount: number
  lastWrongAt: string
}

const note = (
  wrongNoteId: string,
  english: string,
  questionType: Note['questionType'],
  wrongCount: number,
  lastWrongAt: string,
  source: Note['source'] = 'STUDY',
): Note => ({
  wrongNoteId,
  english,
  meanings: ['뜻'],
  questionType,
  source,
  wrongCount,
  lastWrongAt,
})

let active: Note[]
let graduated: Note[]

const toApi = (item: Note) => ({
  wrongNoteId: item.wrongNoteId,
  word: {
    wordId: item.wrongNoteId,
    english: item.english,
    meanings: item.meanings,
    example: null,
    derivatives: [],
    memoryStatus: 'LEARNING' as const,
    favorite: false,
  },
  pack: { packId: 'pack-1', name: '수능' },
  questionType: item.questionType,
  source: item.source,
  wrongCount: item.wrongCount,
  consecutiveCorrect: 0,
  lastWrongAt: item.lastWrongAt,
})

const graduateWrongNotes = vi.fn(async (ids: string[]) => {
  const moved = active.filter((item) => ids.includes(item.wrongNoteId))
  active = active.filter((item) => !ids.includes(item.wrongNoteId))
  graduated = [...moved, ...graduated]
  return { graduated: moved.length }
})

const deleteWrongNotes = vi.fn(async (ids: string[]) => {
  const removed = active.filter((item) => ids.includes(item.wrongNoteId)).length
  active = active.filter((item) => !ids.includes(item.wrongNoteId))
  return { deleted: removed }
})

vi.mock('@/api/wrongNotes', () => ({
  getWrongNotes: ({ status, sort }: { status: string; sort?: string }) => {
    const items = status === 'GRADUATED' ? graduated : active
    const sorted =
      sort === 'MOST_WRONG'
        ? [...items].sort((a, b) => b.wrongCount - a.wrongCount)
        : [...items].sort((a, b) => b.lastWrongAt.localeCompare(a.lastWrongAt))

    return Promise.resolve({ items: sorted.map(toApi), nextCursor: null })
  },
  graduateWrongNotes: (ids: string[]) => graduateWrongNotes(ids),
  deleteWrongNotes: (ids: string[]) => deleteWrongNotes(ids),
}))

beforeEach(() => {
  graduateWrongNotes.mockClear()
  deleteWrongNotes.mockClear()
  active = [
    note('w-1', 'anticipate', 'KO_TO_EN_CHOICE', 3, '2026-11-08T10:00:00Z'),
    note('w-2', 'apparent', 'EN_TO_KO_CHOICE', 2, '2026-11-08T09:00:00Z', 'BATTLE'),
    note('w-3', 'distinguish', 'KO_TO_EN_TYPING', 4, '2026-11-07T09:00:00Z'),
  ]
  graduated = [note('w-9', 'achieve', 'EN_TO_KO_CHOICE', 2, '2026-11-06T09:00:00Z')]
})

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <WrongNotesPage />
    </MemoryRouter>,
  )

  await screen.findByRole('radio', { name: '오답 3' })
  return view
}

const cards = () => screen.getAllByRole('listitem')

test('서버에서 받은 오답과 유형 필터를 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('radio', { name: '오답 3' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '졸업 1' })).toBeInTheDocument()
  expect(cards()).toHaveLength(3)

  const first = cards()[0]
  expect(first).toHaveTextContent('anticipate')
  expect(first).toHaveTextContent('영어 4지선다')
  expect(first).toHaveTextContent('3회')
  expect(first).toHaveTextContent('학습 · 11.08')
})

test('유형 칩을 고르면 그 유형만 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: /한국어 4지선다/ }))

  expect(cards()).toHaveLength(1)
  expect(screen.getByText('apparent')).toBeInTheDocument()
  expect(screen.queryByText('anticipate')).not.toBeInTheDocument()
})

test('많이 틀린 순을 고르면 서버에 그 정렬로 다시 물어본다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '많이 틀린 순' }))

  expect(await screen.findByText('distinguish')).toBeInTheDocument()
  expect(cards()[0]).toHaveTextContent('distinguish')
})

test('선택한 단어를 졸업시키면 서버에 졸업을 요청한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'apparent 선택' }))
  await user.click(screen.getByRole('button', { name: '졸업' }))

  expect(graduateWrongNotes).toHaveBeenCalledWith(['w-1', 'w-2'])
  expect(await screen.findByRole('radio', { name: '오답 1' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '졸업 3' })).toBeInTheDocument()
  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
})

test('선택한 단어를 삭제하면 서버에 삭제를 요청한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'distinguish 선택' }))
  await user.click(screen.getByRole('button', { name: '삭제' }))

  expect(deleteWrongNotes).toHaveBeenCalledWith(['w-3'])
  expect(await screen.findByRole('radio', { name: '오답 2' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '졸업 1' })).toBeInTheDocument()
})

test('졸업 탭은 안내와 졸업 정보를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '졸업 1' }))

  expect(screen.getByText('졸업한 단어를 다시 틀리면 오답 목록으로 돌아와요.')).toBeInTheDocument()
  const first = cards()[0]
  expect(first).toHaveTextContent('achieve')
  expect(first).toHaveTextContent('틀린 횟수 2회')
  expect(first).toHaveTextContent('11.06 졸업')
  expect(screen.queryByRole('checkbox')).not.toBeInTheDocument()
})

test('유형 칩을 바꾸면 선택이 풀린다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('button', { name: /한국어 4지선다/ }))

  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
})
