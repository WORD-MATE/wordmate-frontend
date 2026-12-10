import { request } from '@/lib/api'
import { getAllPackWords, type PackWord } from '@/api/words'

vi.mock('@/lib/api', () => ({ request: vi.fn() }))

const word = (wordId: string): PackWord => ({
  wordId,
  english: wordId,
  meanings: ['뜻'],
  example: null,
  derivatives: [],
  memoryStatus: null,
  favorite: false,
})

const page = (items: PackWord[], nextCursor: string | null) => ({ items, nextCursor })

test('커서를 따라 모든 페이지를 모은다', async () => {
  vi.mocked(request)
    .mockResolvedValueOnce(page([word('a')], 'c1'))
    .mockResolvedValueOnce(page([word('b')], null))

  const words = await getAllPackWords('pack-1')

  expect(words.map((item) => item.wordId)).toEqual(['a', 'b'])
  expect(request).toHaveBeenCalledTimes(2)
})

test('같은 커서를 다시 주면 멈춘다', async () => {
  vi.mocked(request).mockResolvedValue(page([word('a')], 'same'))

  const words = await getAllPackWords('pack-1')

  expect(request).toHaveBeenCalledTimes(2)
  expect(words).toHaveLength(2)
})

test('빈 페이지가 오면 멈춘다', async () => {
  vi.mocked(request).mockResolvedValue(page([], 'c1'))

  const words = await getAllPackWords('pack-1')

  expect(request).toHaveBeenCalledTimes(1)
  expect(words).toHaveLength(0)
})
