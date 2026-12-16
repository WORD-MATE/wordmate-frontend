import { request } from '@/lib/api'
import type { ClientPlatform } from '@/api/types'

export type Device = {
  deviceId: string
  platform: ClientPlatform
  deviceName: string | null
  lastActiveAt: string
  current: boolean
}

export const getDevices = () => request<Device[]>({ method: 'GET', url: '/devices' })

export const signOutDevice = (deviceId: string) =>
  request<void>({ method: 'DELETE', url: `/devices/${deviceId}` })
