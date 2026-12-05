import { request } from '@/lib/api'
import { clearTokens, setTokens } from '@/lib/authTokens'

export type LoginNextStep = 'TERMS_AGREEMENT' | 'TEACHER_CLASS_SELECT' | 'HOME'

export type AuthUser = {
  id: string
  name: string
  role: string
}

export type LoginResponse = {
  accessToken: string | null
  refreshToken: string | null
  expiresIn: number
  nextStep: LoginNextStep
  user: AuthUser
}

export type LoginRequest = {
  code: string
  codeVerifier: string
  redirectUri: string
}

export async function loginWithDataGsm(body: LoginRequest) {
  const result = await request<LoginResponse>({
    method: 'POST',
    url: '/auth/datagsm',
    data: body,
  })

  setTokens({ accessToken: result.accessToken, refreshToken: result.refreshToken })
  return result
}

export async function logout() {
  try {
    await request<void>({ method: 'POST', url: '/auth/logout' })
  } finally {
    clearTokens()
  }
}
