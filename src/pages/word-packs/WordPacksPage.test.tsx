import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import type { PackSummary } from '@/api/types'
import { createPack, getPackCategories, getPacks, type PackListParams } from '@/api/packs'
import WordPackCard from '@/pages/word-packs/WordPackCard'
import WordPacksPage from '@/pages/word-packs/WordPacksPage'

vi.mock('@/api/packs', () => ({
  getPacks: vi.fn(),
  getPackCategories: vi.fn(),
  createPack: vi.fn(),
}))

const pack = (overrides: Partial<PackSummary>): PackSummary => ({
  packId: 'pack-1',
  type: 'DEFAULT',
  name: '수능 필수 영단어 Day 12',
  description: '고2 수준 핵심 어휘 24개',
  categoryId: 'suneung',
  wordCount: 24,
  progress: { studied: 14, total: 24 },
  lastStudiedAt: null,
  shared: false,
  ...overrides,
})

const defaultPack = pack({})
const minePack = pack({
  packId: 'pack-mine',
  type: 'MINE',
  name: '중간고사 대비',
  description: '수행평가 전에 다시 볼 것',
  categoryId: null,
  wordCount: 18,
  progress: { studied: 11, total: 18 },
  shared: true,
})

const lastListParams = () => {
  const calls = vi.mocked(getPacks).mock.calls
  return calls[calls.length - 1][0] as PackListParams
}

beforeEach(() => {
  vi.mocked(getPackCategories).mockResolvedValue([
    { categoryId: 'suneung', name: '수능' },
    { categoryId: 'toeic', name: '토익' },
  ])
  vi.mocked(getPacks).mockImplementation((params) =>
    Promise.resolve({
      items: params.type === 'DEFAULT' ? [defaultPack] : [minePack],
      nextCursor: null,
    }),
  )
  vi.mocked(createPack).mockResolvedValue({
    ...minePack,
    packId: 'pack-new',
    name: '기말고사 대비',
    editable: true,
    memoryStatusCount: { NEW: 0, LEARNING: 0, MEMORIZED: 0 },
    share: null,
  })
})

const renderPage = () =>
  render(
    <MemoryRouter>
      <WordPacksPage />
    </MemoryRouter>,
  )

const tab = (name: string) => screen.getByRole('tab', { name })

test('기본 단어팩 탭에서 서버 카테고리와 단어팩을 보여준다', async () => {
  renderPage()

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(tab('기본 단어팩')).toHaveAttribute('aria-selected', 'true')
  expect(screen.getByRole('button', { name: '전체' })).toHaveAttribute('aria-pressed', 'true')
  expect(await screen.findByRole('button', { name: '토익' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: /새 단어팩/ })).not.toBeInTheDocument()
  expect(lastListParams()).toMatchObject({ type: 'DEFAULT', categoryId: undefined, q: undefined })
})

test('카테고리를 고르면 서버에 categoryId를 넘긴다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(await screen.findByRole('button', { name: '토익' }))

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(lastListParams()).toMatchObject({ type: 'DEFAULT', categoryId: 'toeic' })
})

test('검색어는 서버 질의로 넘어간다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.type(screen.getByLabelText('단어팩 이름으로 검색'), 'IT')

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
  expect(lastListParams()).toMatchObject({ q: 'IT' })
})

test('결과가 비면 빈 상태를 보여준다', async () => {
  vi.mocked(getPacks).mockResolvedValue({ items: [], nextCursor: null })
  renderPage()

  expect(await screen.findByText('조건에 맞는 단어팩이 없어요')).toBeInTheDocument()
})

test('목록을 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(getPacks).mockRejectedValue(new Error('boom'))
  renderPage()

  const retry = await screen.findByRole('button', { name: '다시 시도' })
  vi.mocked(getPacks).mockResolvedValue({ items: [defaultPack], nextCursor: null })
  await user.click(retry)

  expect(await screen.findByText('수능 필수 영단어 Day 12')).toBeInTheDocument()
})

test('내 단어팩 탭에서는 새 단어팩 버튼과 내 단어팩을 보여준다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('내 단어팩'))

  expect(await screen.findByText('중간고사 대비')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /새 단어팩/ })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '전체' })).not.toBeInTheDocument()
  expect(screen.getByText('공유 중')).toBeInTheDocument()
  expect(lastListParams()).toMatchObject({ type: 'MINE' })
})

test('새 단어팩 모달은 이름을 입력해야 만들기가 활성된다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('내 단어팩'))
  await user.click(screen.getByRole('button', { name: /새 단어팩/ }))

  expect(screen.getByRole('dialog', { name: '새 단어팩' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '만들기' })).toBeDisabled()

  await user.type(screen.getByLabelText('이름'), '기말고사 대비')

  expect(screen.getByText('7/30')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '만들기' })).toBeEnabled()
})

test('새 단어팩 모달을 Escape로 닫는다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('내 단어팩'))
  await user.click(screen.getByRole('button', { name: /새 단어팩/ }))
  await user.keyboard('{Escape}')

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
})

test('모달에서 만들면 서버에 단어팩을 만들고 목록을 다시 불러온다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('내 단어팩'))
  await screen.findByText('중간고사 대비')
  await user.click(screen.getByRole('button', { name: /새 단어팩/ }))
  await user.type(screen.getByLabelText('이름'), '  기말고사 대비  ')

  vi.mocked(getPacks).mockResolvedValue({
    items: [minePack, { ...minePack, packId: 'pack-new', name: '기말고사 대비' }],
    nextCursor: null,
  })
  await user.click(screen.getByRole('button', { name: '만들기' }))

  expect(createPack).toHaveBeenCalledWith({ name: '기말고사 대비' })
  expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: '기말고사 대비' })).toBeInTheDocument()
})

test('단어팩 만들기가 실패하면 모달에 안내를 보여준다', async () => {
  const user = userEvent.setup()
  vi.mocked(createPack).mockRejectedValue(new Error('boom'))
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

  await user.type(screen.getByLabelText('단어팩 이름으로 검색'), 'IT')
  await user.click(tab('내 단어팩'))

  expect(screen.getByLabelText('단어팩 이름으로 검색')).toHaveValue('')
  expect(await screen.findByText('중간고사 대비')).toBeInTheDocument()
})

test('방향키로 탭을 옮길 수 있다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(tab('기본 단어팩'))
  await user.keyboard('{ArrowRight}')

  expect(tab('내 단어팩')).toHaveAttribute('aria-selected', 'true')
  expect(tab('내 단어팩')).toHaveFocus()
})

test('진행률은 0~100 범위로 보정된다', () => {
  render(
    <MemoryRouter>
      <WordPackCard pack={{ id: 'x', wordCount: 1, name: 'x', description: 'x', progress: 140 }} />
    </MemoryRouter>,
  )

  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100')
})

test('단어팩 카드는 상세 링크를 가진다', async () => {
  renderPage()

  expect(await screen.findByRole('link', { name: '수능 필수 영단어 Day 12' })).toHaveAttribute(
    'href',
    '/word-packs/pack-1',
  )
})
