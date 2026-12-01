export type DeviceKind = 'desktop' | 'mobile'

export type LoginDevice = {
  id: string
  kind: DeviceKind
  name: string
  detail: string
  current: boolean
}

export const loginDevices: LoginDevice[] = [
  {
    id: 'device-1',
    kind: 'desktop',
    name: 'Windows · Chrome',
    detail: '웹 · 지금 사용 중',
    current: true,
  },
  {
    id: 'device-2',
    kind: 'mobile',
    name: 'iPhone 16PRO · WORD MATE 앱',
    detail: 'iOS · 마지막 접속 10시간 전',
    current: false,
  },
]
