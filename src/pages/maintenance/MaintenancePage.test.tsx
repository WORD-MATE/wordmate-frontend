import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import MaintenancePage from '@/pages/maintenance/MaintenancePage'
import { formatMaintenanceEnd } from '@/pages/maintenance/maintenanceData'
import { paths } from '@/routes/paths'

const renderPage = () =>
  render(
    <MemoryRouter initialEntries={[paths.maintenance]}>
      <Routes>
        <Route path={paths.maintenance} element={<MaintenancePage />} />
        <Route path={paths.home} element={<p>홈 화면</p>} />
      </Routes>
    </MemoryRouter>,
  )

test('끝나는 시각과 안내 문구를 보여준다', () => {
  renderPage()

  expect(screen.getByRole('heading', { name: '서버 점검 중이에요' })).toBeInTheDocument()
  expect(screen.getByText(formatMaintenanceEnd('2026-11-12T04:00:00+09:00')!)).toBeInTheDocument()
  expect(
    screen.getByText(
      '더 안정적인 서비스를 위해 점검하고 있어요. 점검이 끝나면 다시 이용할 수 있어요.',
    ),
  ).toBeInTheDocument()
})

test('다시 확인하기를 누르면 홈으로 간다', async () => {
  const user = userEvent.setup()
  renderPage()

  await user.click(screen.getByRole('button', { name: '다시 확인하기' }))

  expect(screen.getByText('홈 화면')).toBeInTheDocument()
})

test('끝나는 시각을 요일과 함께 쓰고, 없거나 잘못되면 쓰지 않는다', () => {
  expect(formatMaintenanceEnd('2026-11-12T04:00')).toBe('11월 12일(목) 04:00까지')
  expect(formatMaintenanceEnd(null)).toBeNull()
  expect(formatMaintenanceEnd('not-a-date')).toBeNull()
})

test('오프셋이 붙은 시각도 실행 환경과 상관없이 한국 시간으로 쓴다', () => {
  expect(formatMaintenanceEnd('2026-11-11T19:00:00Z')).toBe('11월 12일(목) 04:00까지')
})
