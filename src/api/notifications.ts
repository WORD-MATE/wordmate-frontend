import { request } from '@/lib/api'
import type { CursorPage, CursorParams } from '@/api/types'

export type NotificationType =
  | 'BATTLE_INVITE'
  | 'BATTLE_RESULT'
  | 'RANK_DROP'
  | 'RANK_WEEKLY_RESULT'
  | 'STUDY_REMINDER'
  | 'MORNING_SENTENCE'
  | 'NOTICE'
  | 'MARKETING'
  | 'INQUIRY_ANSWERED'
  | 'FRIEND_REQUEST'
  | 'FRIEND_ACCEPTED'
  | 'BADGE_EARNED'
  | 'SANCTION'
  | 'REPORT_RESULT'
  | 'NEW_DEVICE_LOGIN'
  | 'ADMIN_ALERT'

export type AppNotification = {
  notificationId: string
  type: NotificationType
  title: string
  body: string
  route: string | null
  read: boolean
  createdAt: string
}

export const getNotifications = (params?: CursorParams) =>
  request<CursorPage<AppNotification>>({ method: 'GET', url: '/notifications', params })

export const getUnreadNotificationCount = () =>
  request<{ count: number }>({ method: 'GET', url: '/notifications/unread-count' })

export const readNotification = (notificationId: string) =>
  request<void>({ method: 'PATCH', url: `/notifications/${notificationId}/read` })

export const readAllNotifications = () =>
  request<void>({ method: 'PATCH', url: '/notifications/read-all' })
