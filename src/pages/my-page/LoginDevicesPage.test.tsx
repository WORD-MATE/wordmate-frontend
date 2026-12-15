import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import LoginDevicesPage from '@/pages/my-page/LoginDevicesPage'

const tenHoursAgo = new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString()

let devices = [
  {
    deviceId: 'device-1',
    platform: 'WEB' as const,
    deviceName: 'Windows · Chrome',
    lastActiveAt: new Date().toISOString(),
    current: true,
  },
  {
    deviceId: 'device-2',
    platform: 'IOS' as const,
    deviceName: 'iPhone 16PRO · WORD MATE 앱',
    lastActiveAt: tenHoursAgo,
    current: false,
  },
]

vi.mock('@/api/devices', () => ({
  getDevices: () => Promise.resolve(devices),
  signOutDevice: (deviceId: string) => {
    devices = devices.filter((device) => device.deviceId !== deviceId)
    return Promise.resolve(undefined)
  },
}))

beforeEach(() => {
  devices = [
    {
      deviceId: 'device-1',
      platform: 'WEB',
      deviceName: 'Windows · Chrome',
      lastActiveAt: new Date().toISOString(),
      current: true,
    },
    {
      deviceId: 'device-2',
      platform: 'IOS',
      deviceName: 'iPhone 16PRO · WORD MATE 앱',
      lastActiveAt: tenHoursAgo,
      current: false,
    },
  ]
})

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <LoginDevicesPage />
    </MemoryRouter>,
  )

  await screen.findByRole('heading', { name: /로그인된 기기 2대/ })
  return view
}

const deviceItems = () =>
  within(screen.getByRole('region', { name: '로그인된 기기' })).getAllByRole('listitem')

test('로그인된 기기와 이 기기 표시를 보여준다', async () => {
  await renderPage()

  expect(
    screen.getByText(
      '모르는 기기가 있으면 로그아웃해 주세요. 로그아웃한 기기는 다시 로그인해야 써요.',
    ),
  ).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: '로그인된 기기 2대' })).toBeInTheDocument()

  const items = deviceItems()
  expect(items).toHaveLength(2)
  expect(within(items[0]).getByText('Windows · Chrome')).toBeInTheDocument()
  expect(within(items[0]).getByText('이 기기')).toBeInTheDocument()
  expect(within(items[0]).getByText('웹 · 지금 사용 중')).toBeInTheDocument()
  expect(within(items[1]).getByText('iOS · 마지막 접속 10시간 전')).toBeInTheDocument()
})

test('현재 기기에는 로그아웃 버튼이 없다', async () => {
  await renderPage()

  const items = deviceItems()
  expect(within(items[0]).queryByRole('button', { name: /로그아웃/ })).not.toBeInTheDocument()
  expect(
    within(items[1]).getByRole('button', { name: 'iPhone 16PRO · WORD MATE 앱 로그아웃' }),
  ).toBeInTheDocument()
})

test('기기를 로그아웃하면 목록에서 빠진다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: 'iPhone 16PRO · WORD MATE 앱 로그아웃' }))

  expect(await screen.findByRole('heading', { name: '로그인된 기기 1대' })).toBeInTheDocument()
  expect(deviceItems()).toHaveLength(1)
  expect(screen.getByText('이 기기 말고는 로그인된 기기가 없어요.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: '다른 기기 모두 로그아웃' })).not.toBeInTheDocument()
})

test('다른 기기 모두 로그아웃하면 이 기기만 남는다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '다른 기기 모두 로그아웃' }))

  await screen.findByRole('heading', { name: '로그인된 기기 1대' })
  const items = deviceItems()
  expect(items).toHaveLength(1)
  expect(within(items[0]).getByText('이 기기')).toBeInTheDocument()
})
