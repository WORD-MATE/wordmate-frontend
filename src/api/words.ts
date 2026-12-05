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

export async function getAllPackWords(packId: string) {
  const words: PackWord[] = []
  let cursor: string | undefined

  do {
    const page = await getPackWords(packId, { cursor, size: 50 })
    words.push(...page.items)
    cursor = page.nextCursor ?? undefined
  } while (cursor)

  return words
}
