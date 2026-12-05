import type { Device } from '@/api/devices'
import { relativeTime } from '@/lib/datetime'

export type DeviceKind = 'desktop' | 'mobile'

export type LoginDevice = {
  id: string
  kind: DeviceKind
  name: string
  detail: string
  current: boolean
}

const platformLabel = { WEB: '웹', IOS: 'iOS', ANDROID: 'Android' } as const

const defaultName = { WEB: '웹 브라우저', IOS: 'iOS 기기', ANDROID: 'Android 기기' } as const

export function toLoginDevice(device: Device): LoginDevice {
  const platform = platformLabel[device.platform]

  return {
    id: device.deviceId,
    kind: device.platform === 'WEB' ? 'desktop' : 'mobile',
    name: device.deviceName ?? defaultName[device.platform],
    detail: device.current
      ? `${platform} · 지금 사용 중`
      : `${platform} · 마지막 접속 ${relativeTime(device.lastActiveAt)}`,
    current: device.current,
  }
}
