const SESSION_KEY = 'wordmate.signedIn'

const listeners = new Set<() => void>()

const notify = () => listeners.forEach((listener) => listener())

const readStoredFlag = () => {
  try {
    return window.localStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

const writeStoredFlag = (signedIn: boolean) => {
  try {
    if (signedIn) window.localStorage.setItem(SESSION_KEY, '1')
    else window.localStorage.removeItem(SESSION_KEY)
  } catch {
    return
  }
}

let signedIn = readStoredFlag()

export const hasSession = () => signedIn

export function markSignedIn() {
  if (signedIn) return

  signedIn = true
  writeStoredFlag(true)
  notify()
}

export function clearSession() {
  if (!signedIn) return

  signedIn = false
  writeStoredFlag(false)
  notify()
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
