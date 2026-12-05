const REFRESH_TOKEN_KEY = 'wordmate.refreshToken'

let accessToken: string | null = null
const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

const readStoredRefreshToken = () => {
  try {
    return window.localStorage.getItem(REFRESH_TOKEN_KEY)
  } catch {
    return null
  }
}

const writeStoredRefreshToken = (token: string | null) => {
  try {
    if (token === null) window.localStorage.removeItem(REFRESH_TOKEN_KEY)
    else window.localStorage.setItem(REFRESH_TOKEN_KEY, token)
  } catch {
    return
  }
}

export const getAccessToken = () => accessToken

export const getRefreshToken = () => readStoredRefreshToken()

export function setTokens(tokens: { accessToken: string | null; refreshToken?: string | null }) {
  accessToken = tokens.accessToken
  if (tokens.refreshToken !== undefined) writeStoredRefreshToken(tokens.refreshToken)
  notify()
}

export function clearTokens() {
  accessToken = null
  writeStoredRefreshToken(null)
  notify()
}

export const hasSession = () => accessToken !== null || readStoredRefreshToken() !== null

export function subscribeTokens(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
