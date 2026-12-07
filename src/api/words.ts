import { request } from '@/lib/api'
import type { CursorPage, CursorParams, MemoryStatus } from '@/api/types'

export type PackWord = {
  wordId: string
  english: string
  meanings: string[]
  example: string | null
  derivatives: string[]
  memoryStatus: MemoryStatus | null
  favorite: boolean
}

export type PackWordListParams = CursorParams & {
  memoryStatus?: MemoryStatus
}

export const getPackWords = (packId: string, params?: PackWordListParams) =>
  request<CursorPage<PackWord>>({ method: 'GET', url: `/packs/${packId}/words`, params })

export const addWordFavorite = (wordId: string) =>
  request<void>({ method: 'PUT', url: `/words/${wordId}/favorite` })

export const removeWordFavorite = (wordId: string) =>
  request<void>({ method: 'DELETE', url: `/words/${wordId}/favorite` })

export const getFavoriteWords = (params?: CursorParams) =>
  request<CursorPage<PackWord>>({ method: 'GET', url: '/words/favorites', params })

const WORD_PAGE_SIZE = 50
const MAX_WORD_PAGES = 40

export async function getAllPackWords(packId: string) {
  const words: PackWord[] = []
  const seenCursors = new Set<string>()
  let cursor: string | undefined

  for (let page = 0; page < MAX_WORD_PAGES; page += 1) {
    const result = await getPackWords(packId, { cursor, size: WORD_PAGE_SIZE })
    words.push(...result.items)

    const next = result.nextCursor ?? undefined
    if (next === undefined || result.items.length === 0 || seenCursors.has(next)) break

    seenCursors.add(next)
    cursor = next
  }

  return words
}
