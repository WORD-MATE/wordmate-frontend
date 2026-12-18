import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { PackSummary, PackDetail } from '@/lib/types'
import WordPacksPage from '@/pages/word-packs/WordPacksPage'

const defaultPack: PackSummary = {
  packId: 'pack-1',
  type: 'DEFAULT',
  name: '수능 필수 영단어 Day 12',
  description: '고2 수준 핵심 어휘 24개',
  categoryId: 'suneung',
  wordCount: 24,
  progress: { memorized: 10, learning: 4, newCount: 10, total: 24, percent: 58 },
  lastStudiedAt: null,
  shared: false,
}

const customPack: PackSummary = {
  packId: 'pack-mine',
  type: 'CUSTOM',
  name: '중간고사 대비',
  description: '수행평가 전에 다시 볼 것',
  categoryId: null,
  wordCount: 18,
  progress: { memorized: 7, learning: 4, newCount: 7, total: 18, percent: 61 },
  lastStudiedAt: null,
  shared: true,
}

const listPacks = vi.fn((params?: { type?: string }) =>
  Promise.resolve({
    items: params?.type === 'CUSTOM' ? [customPack] : [defaultPack],
    nextCursor: null,
  }),
)

const createPack = vi.fn().mockResolvedValue({
  ...customPack,
  packId: 'pack-new',
  name: '기말고사 대비',
  editable: true,
  memoryStatusCount: { memorized: 0, learning: 0, new: 0 },
  share: null,
} as PackDetail)

vi.mock('@/lib/services', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    packsApi: {
      categories: () =>
        Promise.resolve([
          { categoryId: 'suneung', name: '수능' },
          { categoryId: 'toeic', name: '토익' },
        ]),
      list: (params?: { type?: string; categoryId?: string; cursor?: string }) => listPacks(params),
      create: (data: { name: string }) => createPack(data),
      get: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
  }
})

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

beforeEach(() => {
  queryClient.clear()
  listPacks.mockReset()
  listPacks.mockImplementation((params?: { type?: string }) =>
    Promise.resolve({
      items: params?.type === 'CUSTOM' ? [customPack] : [defaultPack],
      nextCursor: null,
    }),
  )
  createPack.mockReset()
  createPack.mockResolvedValue({
    ...customPack,
    packId: 'pack-new',
    name: '기말고사 대비',
    editable: true,
    memoryStatusCount: { memorized: 0, learning: 0, new: 0 },
    share: null,
  } as PackDetail)
})

const renderPage = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <WordPacksPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )

const tab = (name: string) => screen.getByRole('tab', { name })

test('기본 단어팩 탭에서 서버 카테고리와 단어팩을 보여준다', async () => {
  renderPage()

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(tab('기본 단어팩')).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute('aria-pressed', 'true')
  expect(await screen.findByRole('button', { name: '토익' })).toBeInTheDocument()
})

test('카테고리를 고르면 서버에 categoryId를 넘긴다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(await screen.findByRole('button', { name: '토익' }))

  expect(listPacks).toHaveBeenCalledWith(expect.objectContaining({ categoryId: 'toeic' }))
})

test('검색어는 서버 질의로 넘어간다', async () => {
  const user = userEvent.setup()
  renderPage()
  await screen.findByText('수능 필수 영단어 Day 12')

  await user.type(screen.getByLabelText('단어팩 이름으로 검색'), 'IT')

  expect(screen.queryByText('수능 필수 영단어 Day 12')).not.toBeInTheDocument()
})

test('결과가 비면 빈 상태를 보여준다', async () => {
  listPacks.mockResolvedValue({ items: [], nextCursor: null })
  renderPage()

  expect(await screen.findByText('조건에 맞는 단어팩이 없어요')).toBeInTheDocument()
})

test('목록을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  listPacks.mockRejectedValueOnce(new Error('boom'))
  renderPage()

  const retry = await screen.findByRole('button', { name: '다시 시도' })
  listPacks.mockResolvedValue({ items: [defaultPack], nextCursor: null })
  await user.click(retry)

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
})

test('내 단어팩 탭에서는 새 단어팩 버튼과 내 단어팩을 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('내 단어팩'))

  expect(await screen.findByText('중간고사 대비')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /새 단어팩/ })).toBeInTheDocument()
})

test('모달에서 만들면 서버에 단어팩을 만들고 목록을 다시 불러온다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('내 단어팩'))
  await screen.findByText('중간고사 대비')
  await user.click(screen.getByRole('button', { name: /새 단어팩/ }))
  await user.type(screen.getByLabelText('이름'), '  기말고사 대비  ')

  listPacks.mockResolvedValue({
    items: [customPack, { ...customPack, packId: 'pack-new', name: '기말고사 대비' }],
    nextCursor: null,
  })
  await user.click(screen.getByRole('button', { name: '만들기' }))

  expect(createPack).toHaveBeenCalledWith({ name: '기말고사 대비' })
})

test('단어팩 만들기가 실패하면 모달에 안내를 보여준다', async () => {
  const user = userEvent.setup()
  createPack.mockRejectedValueOnce(new Error('boom'))
  renderPage()

  await user.click(tab('내 단어팩'))
  await user.click(screen.getByRole('button', { name: /새 단어팩/ }))
  await user.type(screen.getByLabelText('이름'), '기말고사 대비')
  await user.click(screen.getByRole('button', { name: '만들기' }))

  expect(screen.getByRole('dialog', { name: '새 단어팩' })).toBeInTheDocument()
  expect(screen.getByText('단어팩을 만들지 못했어요. 다시 시도해 주세요.')).toBeInTheDocument()
})

test('탭을 바꾸면 검색어가 초기화된다', async () => {
  const user = userEvent.setup()
  renderPage()
  await screen.findByText('수능 필수 영단어 Day 12')

  await user.type(screen.getByLabelText('단어팩 이름으로 검색'), 'IT')
  await user.click(tab('내 단어팩'))

  expect(screen.getByLabelText('단어팩 이름으로 검색')).toHaveValue('')
  expect(await screen.findByText('중간고사 대비')).toBeInTheDocument()
})

test('단어팩 카드는 상세 링크를 가진다', async () => {
  renderPage()

  expect(await screen.findByRole('link', { name: '수능 필수 영단어 Day 12' })).toHaveAttribute(
    'href',
    '/word-packs/pack-1',
  )
})
