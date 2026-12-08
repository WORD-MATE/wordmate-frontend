import { request } from '@/lib/api'
import { MAX_PAGE_SIZE } from '@/api/types'
import type { CursorPage, CursorParams, Me, PolicyType, UserSummary } from '@/api/types'

export type XpSource =
  | 'STUDY'
  | 'PACK_COMPLETE'
  | 'BATTLE'
  | 'MORNING'
  | 'MISSION'
  | 'CHALLENGE'
  | 'WRONG_NOTE_REVIEW'
  | 'ADMIN_ADJUST'

export type XpBlockedReason =
  'DAILY_CAP' | 'REPEAT_LIMIT' | 'FORFEIT' | 'TOO_FAST' | 'NOT_COMPLETED'

export type XpLog = {
  xpLogId: string
  source: XpSource
  title: string
  amount: number
  blockedReason: XpBlockedReason | null
  createdAt: string
}

export type Avatar = {
  avatarId: string
  imageUrl: string
}

export type UserProfile = {
  user: UserSummary
  isMe: boolean
  isPublic: boolean
  level: number
  tier: string | null
  representativeBadge: { badgeId: string; name: string; imageUrl: string } | null
  relation: {
    isFriend: boolean
    friendRequest: 'RECEIVED' | 'SENT' | null
    isBlocked: boolean
  }
}

export type AgreementPolicy = {
  type: PolicyType
  version: string
  title: string
  required: boolean
  agreed: boolean
  agreedAt: string | null
}

export const getMe = () => request<Me>({ method: 'GET', url: '/users/me' })

export const updateProfile = (body: { avatarId?: string; representativeBadgeId?: string | null }) =>
  request<Me>({ method: 'PATCH', url: '/users/me/profile', data: body })

export const updatePrivacy = (rankingPublic: boolean) =>
  request<{ rankingPublic: boolean; rankingOnboarded: boolean }>({
    method: 'PATCH',
    url: '/users/me/privacy',
    data: { rankingPublic },
  })

export const getAvatars = () => request<Avatar[]>({ method: 'GET', url: '/users/avatars' })

export const getXpHistory = (params?: CursorParams) =>
  request<CursorPage<XpLog>>({ method: 'GET', url: '/users/me/xp-history', params })

const MAX_XP_PAGES = 4

export async function getRecentXpHistory(maxPages: number = MAX_XP_PAGES) {
  const items: XpLog[] = []
  const seenCursors = new Set<string>()
  let cursor: string | undefined

  for (let page = 0; page < maxPages; page += 1) {
    const result = await getXpHistory({ cursor, size: MAX_PAGE_SIZE })
    items.push(...result.items)

    const next = result.nextCursor ?? undefined
    if (next === undefined || result.items.length === 0 || seenCursors.has(next)) break

    seenCursors.add(next)
    cursor = next
  }

  return items
}

export const getUserProfile = (userId: string) =>
  request<UserProfile>({ method: 'GET', url: `/users/${userId}` })

export const searchUsers = (params: { q: string } & CursorParams) =>
  request<CursorPage<UserSummary>>({ method: 'GET', url: '/users/search', params })

export const getAgreements = () =>
  request<{ policies: AgreementPolicy[]; needsAgreement: boolean }>({
    method: 'GET',
    url: '/users/me/agreements',
  })

export const submitAgreements = (items: { type: PolicyType; version: string; agreed: boolean }[]) =>
  request<{ nextStep: 'TERMS_AGREEMENT' | 'TEACHER_CLASS_SELECT' | 'HOME' }>({
    method: 'POST',
    url: '/users/me/agreements',
    data: { items },
  })

export const withdraw = () =>
  request<void>({ method: 'DELETE', url: '/users/me', data: { confirm: true } })
