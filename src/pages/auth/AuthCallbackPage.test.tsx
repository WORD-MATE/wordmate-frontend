import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import AuthCallbackPage from '@/pages/auth/AuthCallbackPage'
import { rememberLoginHandoff } from '@/lib/pkce'

const login = vi.fn()

vi.mock('@/api/auth', () => ({
  loginWithDataGsm: (body: unknown) => login(body),
}))

beforeEach(() => {
  login.mockReset()
  login.mockResolvedValue({ nextStep: 'HOME' })
  window.sessionStorage.clear()
})

const renderCallback = (search: string) =>
  render(
    <MemoryRouter initialEntries={[`/auth/callback${search}`]}>
      <Routes>
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/" element={<p>홈 화면</p>} />
      </Routes>
    </MemoryRouter>,
  )

test('state가 일치하면 저장한 code verifier로 토큰을 교환한다', async () => {
  rememberLoginHandoff({ codeVerifier: 'verifier-1', state: 'state-1' })
  renderCallback('?code=code-1&state=state-1')

  expect(await screen.findByText('홈 화면')).toBeInTheDocument()
  expect(login).toHaveBeenCalledTimes(1)
  expect(login.mock.calls[0][0]).toMatchObject({ code: 'code-1', codeVerifier: 'verifier-1' })
})

test('state가 다르면 교환하지 않고 다시 로그인하라고 알린다', async () => {
  rememberLoginHandoff({ codeVerifier: 'verifier-1', state: 'state-1' })
  renderCallback('?code=code-1&state=state-attacker')

  expect(await screen.findByText(/로그인 요청이 올바르지 않아요/)).toBeInTheDocument()
  expect(screen.getByRole('link', { name: '로그인으로 돌아가기' })).toBeInTheDocument()
  expect(login).not.toHaveBeenCalled()
})

test('저장한 로그인 정보가 없으면 처음부터 다시 로그인하라고 알린다', async () => {
  renderCallback('?code=code-1&state=state-1')

  expect(await screen.findByText(/로그인 정보가 없어/)).toBeInTheDocument()
  expect(login).not.toHaveBeenCalled()
})
