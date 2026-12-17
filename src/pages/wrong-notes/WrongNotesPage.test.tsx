import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { WrongNote } from '@/lib/types'
import WrongNotesPage from '@/pages/wrong-notes/WrongNotesPage'

let items: WrongNote[]
const graduateFn = vi.fn(async (_ids: string[]) => void 0)

vi.mock('@/lib/services', () => ({
  wrongNotesApi: {
    list: () => Promise.resolve({ items, nextCursor: null }),
    graduate: (ids: string[]) => graduateFn(ids),
    deleteMany: vi.fn(),
  },
}))

beforeEach(() => {
  graduateFn.mockClear()
  items = [
    {
      wordId: 'w-1',
      english: 'anticipate',
      korean: '예상하다',
      wrongCount: 3,
      lastWrongAt: '2026-11-08T10:00:00Z',
      packName: '수능',
    },
    {
      wordId: 'w-2',
      english: 'apparent',
      korean: '명백한',
      wrongCount: 2,
      lastWrongAt: '2026-11-08T09:00:00Z',
      packName: '수능',
    },
    {
      wordId: 'w-3',
      english: 'distinguish',
      korean: '구별하다',
      wrongCount: 4,
      lastWrongAt: '2026-11-07T09:00:00Z',
      packName: '수능',
    },
  ]
})

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

const renderPage = async () => {
  queryClient.clear()
  const view = render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <WrongNotesPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  await screen.findByRole('radio', { name: '오답 3' })
  return view
}

const cards = () => screen.getAllByRole('listitem')

test('서버에서 받은 오답 개수를 탭에 보여준다', async () => {
  await renderPage()

  expect(screen.getByRole('radio', { name: '오답 3' })).toBeInTheDocument()
  expect(cards()).toHaveLength(3)
  expect(cards()[0]).toHaveTextContent('anticipate')
})

test('많이 틀린 순을 고르면 그 정렬로 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '많이 틀린 순' }))

  expect(cards()[0]).toHaveTextContent('distinguish')
})

test('선택한 단어를 졸업시키면 서버에 졸업을 요청한다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  await user.click(screen.getByRole('checkbox', { name: 'apparent 선택' }))
  await user.click(screen.getByRole('button', { name: '졸업' }))

  expect(graduateFn).toHaveBeenCalledWith(['w-1', 'w-2'])
})

test('졸업 탭은 안내 메시지를 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '졸업' }))

  expect(screen.getByText(/졸업한 단어/)).toBeInTheDocument()
})

test('탭을 바꾸면 선택이 풀린다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: 'anticipate 선택' }))
  expect(screen.getByRole('toolbar', { name: '선택한 오답' })).toBeInTheDocument()

  await user.click(screen.getByRole('radio', { name: '졸업' }))
  await user.click(screen.getByRole('radio', { name: '오답 3' }))

  expect(screen.queryByRole('toolbar', { name: '선택한 오답' })).not.toBeInTheDocument()
})
