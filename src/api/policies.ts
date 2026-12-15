import { request } from '@/lib/api'
import type { PolicyType } from '@/api/types'

export type Policy = {
  type: PolicyType
  version: string
  title: string
  effectiveAt: string
  content: string
  history: { version: string; effectiveAt: string }[]
}

export const getPolicy = (type: PolicyType, version?: string) =>
  request<Policy>({
    method: 'GET',
    url: `/policies/${type}`,
    params: version ? { version } : undefined,
  })
