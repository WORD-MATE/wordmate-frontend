import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import type { PackDetail, WordSummary } from '@/lib/types'
import { paths } from '@/routes/paths'
import WordPackDetailPage from '@/pages/word-packs/WordPackDetailPage'

const packDetail: PackDetail = {
  packId: 'pack-1',
  type: 'DEFAULT',
  name: '수능 필수 영단어 Day 12',
  description: '고2 수준 핵심 어휘 24개',
  categoryId: 'suneung',
  wordCount: 4,
  progress: { memorized: 2, learning: 1, newCount: 1, total: 4, percent: 50 },
  lastStudiedAt: null,
  shared: false,
  editable: false,
  memoryStatusCount: { memorized: 2, learning: 1, new: 1 },
  share: null,
}

const words: WordSummary[] = [
  {
    wordId: 'w-1',
    english: 'abandon',
    korean: '버리다, 포기하다',
    example: 'They had to abandon the car.',
    memoryStatus: 'MEMORIZED',
    favorite: false,
    wrongCount: 0,
  },
  {
    wordId: 'w-2',
    english: 'accurate',
    korean: '정확한',
    memoryStatus: 'MEMORIZED',
    favorite: false,
    wrongCount: 0,
  },
  {
    wordId: 'w-3',
    english: 'achieve',
    korean: '성취하다',
    memoryStatus: 'LEARNING',
    favorite: true,
    wrongCount: 1,
  },
  {
    wordId: 'w-4',
    english: 'assume',
    korean: '가정하다',
    memoryStatus: 'NEW',
    favorite: false,
    wrongCount: 0,
  },
]

const setFavorite = vi.fn(async (_wordId: string) => void 0)
const removeFavorite = vi.fn(async (_wordId: string) => void 0)
const listWords = vi.fn((_packId: string, _cursor?: string) =>
  Promise.resolve({ items: words, nextCursor: null }),
)
const getPack = vi.fn((_packId: string) => Promise.resolve(packDetail))

vi.mock('@/lib/services', async (importOriginal) => {
  const actual = (await importOriginal()) as Record<string, unknown>
  return {
    ...actual,
    packsApi: {
      ...(actual as { packsApi: Record<string, unknown> }).packsApi,
      get: (packId: string) => getPack(packId),
    },
    wordsApi: {
      list: (packId: string, cursor?: string) => listWords(packId, cursor),
      setFavorite: (wordId: string) => setFavorite(wordId),
      removeFavorite: (wordId: string) => removeFavorite(wordId),
    },
  }
})

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })

beforeEach(() => {
  queryClient.clear()
  setFavorite.mockClear()
  removeFavorite.mockClear()
  listWords.mockClear()
  getPack.mockClear()
  listWords.mockResolvedValue({ items: words, nextCursor: null })
  getPack.mockResolvedValue(packDetail)
})

const renderPage = () =>
  render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/word-packs/pack-1']}>
        <Routes>
          <Route path={paths.wordPackDetail} element={<WordPackDetailPage />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  )

const renderLoaded = async () => {
  renderPage()
  await screen.findByRole('heading', { name: '수능 필수 영단어 Day 12' })
  await screen.findByText('abandon')
}

test('단어팩 이름과 학습 현황을 보여준다', async () => {
  await renderLoaded()

  expect(screen.getByRole('heading', { name: '수능 필수 영단어 Day 12' })).toBeInTheDocument()
  expect(screen.getByRole('button', { name: /전체/ })).toHaveAttribute('aria-pressed', 'true')
})

test('상태 필터를 고르면 해당 상태 단어만 남는다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  await user.click(screen.getByRole('button', { name: /암기 완료/ }))

  expect(screen.getByText('abandon')).toBeInTheDocument()
  expect(screen.queryByText('assume')).not.toBeInTheDocument()
})

test('즐겨찾기 필터는 즐겨찾기한 단어만 보여준다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  await user.click(screen.getByRole('button', { name: /^즐겨찾기/ }))

  expect(screen.getByText('achieve')).toBeInTheDocument()
  expect(screen.queryByText('abandon')).not.toBeInTheDocument()
})

test('즐겨찾기 버튼을 누르면 서버에 반영하고 상태가 바뀐다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  const favoriteButton = screen.getByRole('button', { name: 'abandon 즐겨찾기' })
  expect(favoriteButton).toHaveAttribute('aria-pressed', 'false')

  await user.click(favoriteButton)

  expect(setFavorite).toHaveBeenCalledWith('w-1')
})

test('즐겨찾기 호출이 실패하면 상태를 되돌린다', async () => {
  const user = userEvent.setup()
  setFavorite.mockRejectedValueOnce(new Error('boom'))
  await renderLoaded()

  await user.click(screen.getByRole('button', { name: 'abandon 즐겨찾기' }))

  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'abandon 즐겨찾기' })).toHaveAttribute(
      'aria-pressed',
      'false',
    ),
  )
})

test('단어나 뜻으로 검색한다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  await user.type(screen.getByLabelText('단어나 뜻으로 찾기'), '정확')

  expect(screen.getByText('accurate')).toBeInTheDocument()
  expect(screen.queryByText('abandon')).not.toBeInTheDocument()
})

test('조건에 맞는 단어가 없으면 빈 상태를 보여준다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  await user.type(screen.getByLabelText('단어나 뜻으로 찾기'), '없는단어')

  expect(screen.getByText('조건에 맞는 단어가 없어요')).toBeInTheDocument()
})

test('단어를 불러오지 못하면 다시 시도 버튼을 보여준다', async () => {
  const user = userEvent.setup()
  listWords.mockRejectedValueOnce(new Error('boom'))
  renderPage()

  const retry = await screen.findByRole('button', { name: '다시 시도' })
  listWords.mockResolvedValue({ items: words, nextCursor: null })
  await user.click(retry)

  expect(await screen.findByText('abandon')).toBeInTheDocument()
})

test('뜻 가리기를 켜면 뜻을 숨긴다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  const toggle = screen.getByRole('checkbox', { name: '뜻 가리기' })
  expect(toggle).not.toBeChecked()

  await user.click(toggle)

  expect(toggle).toBeChecked()
  expect(screen.getByText('버리다, 포기하다')).toHaveClass('text-transparent')
})

test('뜻을 가린 상태에서 뜻을 누르면 그 단어만 보인다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  await user.click(screen.getByRole('checkbox', { name: '뜻 가리기' }))
  expect(screen.getByText('버리다, 포기하다')).toHaveClass('text-transparent')

  await user.click(screen.getByRole('button', { name: 'abandon 뜻 보기' }))

  expect(screen.getByText('버리다, 포기하다')).not.toHaveClass('text-transparent')
  expect(screen.getByText('정확한')).toHaveClass('text-transparent')
})

test('펼친 뜻을 다시 누르면 가려진다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  await user.click(screen.getByRole('checkbox', { name: '뜻 가리기' }))
  await user.click(screen.getByRole('button', { name: 'abandon 뜻 보기' }))
  await user.click(screen.getByRole('button', { name: 'abandon 뜻 숨기기' }))

  expect(screen.getByText('버리다, 포기하다')).toHaveClass('text-transparent')
})

test('뜻 가리기를 껐다 켜면 펼쳐 둔 뜻도 다시 가려진다', async () => {
  const user = userEvent.setup()
  await renderLoaded()

  const toggle = screen.getByRole('checkbox', { name: '뜻 가리기' })
  await user.click(toggle)
  await user.click(screen.getByRole('button', { name: 'abandon 뜻 보기' }))
  await user.click(toggle)
  await user.click(toggle)

  expect(screen.getByText('버리다, 포기하다')).toHaveClass('text-transparent')
})

type FakeVoice = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService'>

function stubSpeechSynthesis(voices: FakeVoice[]) {
  const spoken: { text: string; voice: FakeVoice | null; lang: string }[] = []

  class FakeUtterance {
    text: string
    voice: FakeVoice | null = null
    lang = ''
    constructor(text: string) {
      this.text = text
    }
  }

  vi.stubGlobal('SpeechSynthesisUtterance', FakeUtterance)
  vi.stubGlobal('speechSynthesis', {
    getVoices: () => voices,
    speak: (utterance: FakeUtterance) =>
      spoken.push({ text: utterance.text, voice: utterance.voice, lang: utterance.lang }),
    cancel: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  })

  return spoken
}

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

test('영어 음성이 있으면 그 음성으로 읽는다', async () => {
  const spoken = stubSpeechSynthesis([
    { name: 'Heami', lang: 'ko-KR', localService: true },
    { name: 'Microsoft Zira', lang: 'en-US', localService: true },
  ])
  const user = userEvent.setup()
  await renderLoaded()

  const button = await waitFor(() => {
    const found = screen.getByRole('button', { name: 'abandon 발음 듣기' })
    expect(found).toBeEnabled()
    return found
  })
  await user.click(button)

  expect(spoken).toHaveLength(1)
  expect(spoken[0].text).toBe('abandon')
  expect(spoken[0].voice?.name).toBe('Microsoft Zira')
  expect(spoken[0].lang).toBe('en-US')
})

test('영어 음성이 없으면 발음 버튼을 비활성화한다', async () => {
  const spoken = stubSpeechSynthesis([{ name: 'Heami', lang: 'ko-KR', localService: true }])
  await renderLoaded()

  const button = screen.getByRole('button', { name: 'abandon 발음 듣기' })
  expect(button).toBeDisabled()
  expect(spoken).toHaveLength(0)
})
