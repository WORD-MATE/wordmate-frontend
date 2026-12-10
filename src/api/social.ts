import { request } from '@/lib/api'
import type { UserSummary } from '@/api/types'

export type Friend = {
  user: UserSummary
  since: string
}

export type FriendRequest = {
  requestId: string
  user: UserSummary
  createdAt: string
}

export type Badge = {
  badgeId: string
  type: 'ACHIEVEMENT' | 'SEASON'
  name: string
  description: string
  condition: string
  imageUrl: string
  earned: boolean
  earnedAt: string | null
}

export const getFriends = () => request<Friend[]>({ method: 'GET', url: '/friends' })

export const getFriendRequests = () =>
  request<{ received: FriendRequest[]; sent: FriendRequest[] }>({
    method: 'GET',
    url: '/friends/requests',
  })

export const sendFriendRequest = (userId: string) =>
  request<void>({ method: 'POST', url: '/friends/requests', data: { userId } })

export const acceptFriendRequest = (requestId: string) =>
  request<void>({ method: 'POST', url: `/friends/requests/${requestId}/accept` })

export const cancelFriendRequest = (requestId: string) =>
  request<void>({ method: 'DELETE', url: `/friends/requests/${requestId}` })

export const removeFriend = (userId: string) =>
  request<void>({ method: 'DELETE', url: `/friends/${userId}` })

export const getBadges = (userId?: string) =>
  request<Badge[]>({ method: 'GET', url: '/badges', params: userId ? { userId } : undefined })

export const getBlocks = () => request<{ user: UserSummary }[]>({ method: 'GET', url: '/blocks' })

export const blockUser = (userId: string) =>
  request<void>({ method: 'POST', url: '/blocks', data: { userId } })

export const unblockUser = (userId: string) =>
  request<void>({ method: 'DELETE', url: `/blocks/${userId}` })

export type ReportReason = 'INAPPROPRIATE_CONTENT' | 'OFFENSIVE_REACTION' | 'CHEATING' | 'OTHER'

export const reportUser = (body: {
  targetId: string
  reason: ReportReason
  detail?: string
  battleId?: string
}) =>
  request<{ reportId: string }>({
    method: 'POST',
    url: '/reports',
    data: { targetType: 'USER', ...body },
  })
