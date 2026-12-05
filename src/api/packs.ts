import { request } from '@/lib/api'
import type { CursorPage, CursorParams, MemoryStatus, PackSummary } from '@/api/types'

export type PackCategory = {
  categoryId: string
  name: string
}

export type PackDetail = PackSummary & {
  editable: boolean
  memoryStatusCount: Record<MemoryStatus, number>
  share: { shareCode: string; url: string } | null
}

export type PackListParams = CursorParams & {
  type: 'DEFAULT' | 'MINE'
  categoryId?: string
  q?: string
  sort?: 'RECOMMENDED' | 'NAME' | 'RECENT'
}

export const getPacks = (params: PackListParams) =>
  request<CursorPage<PackSummary>>({ method: 'GET', url: '/packs', params })

export const getPackCategories = () =>
  request<PackCategory[]>({ method: 'GET', url: '/packs/categories' })

export const getPack = (packId: string) =>
  request<PackDetail>({ method: 'GET', url: `/packs/${packId}` })

export const createPack = (body: { name: string; description?: string; categoryId?: string }) =>
  request<PackDetail>({ method: 'POST', url: '/packs', data: body })
