const SESSION_KEY = 'wm_signed_in'

export function hasSession(): boolean {
  return localStorage.getItem(SESSION_KEY) === '1'
}

export function markSignedIn() {
  localStorage.setItem(SESSION_KEY, '1')
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}
