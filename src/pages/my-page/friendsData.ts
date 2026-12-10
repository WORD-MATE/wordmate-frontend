import type { UserSummary } from '@/api/types'
import { relativeTime } from '@/lib/datetime'

export type FriendTab = 'friends' | 'received' | 'sent' | 'blocked'

export type Person = {
  id: string
  name: string
  classroom: string
}

export type Friend = Person & { tier: string | null }

export type FriendRequest = Person & { note: string; userId: string }

export const classroomOf = (user: UserSummary) =>
  user.grade === null || user.classNo === null ? '' : `${user.grade}학년 ${user.classNo}반`

export const toPerson = (user: UserSummary): Person => ({
  id: user.userId,
  name: user.name,
  classroom: classroomOf(user),
})

export const toFriend = (user: UserSummary): Friend => ({
  ...toPerson(user),
  tier: user.tier,
})

export const toReceivedRequest = (request: {
  requestId: string
  user: UserSummary
  createdAt: string
}): FriendRequest => ({
  id: request.requestId,
  userId: request.user.userId,
  name: request.user.name,
  classroom: classroomOf(request.user),
  note: `${relativeTime(request.createdAt)} 요청`,
})

export const toSentRequest = (request: {
  requestId: string
  user: UserSummary
  createdAt: string
}): FriendRequest => ({
  id: request.requestId,
  userId: request.user.userId,
  name: request.user.name,
  classroom: classroomOf(request.user),
  note: '수락 기다리는 중',
})

export const friendSubtitle = (friend: Friend) =>
  [friend.classroom, friend.tier].filter((part) => Boolean(part)).join(' · ')
