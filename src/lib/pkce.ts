const VERIFIER_KEY = 'wordmate.pkceVerifier'
const STATE_KEY = 'wordmate.oauthState'

export type LoginHandoff = {
  codeVerifier: string
  state: string
}

const base64Url = (bytes: Uint8Array) => {
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })

  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function createRandomToken() {
  const bytes = new Uint8Array(32)
  window.crypto.getRandomValues(bytes)
  return base64Url(bytes)
}

export const createCodeVerifier = createRandomToken

export const createOauthState = createRandomToken

export async function createCodeChallenge(verifier: string) {
  const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64Url(new Uint8Array(digest))
}

export function rememberLoginHandoff({ codeVerifier, state }: LoginHandoff) {
  window.sessionStorage.setItem(VERIFIER_KEY, codeVerifier)
  window.sessionStorage.setItem(STATE_KEY, state)
}

export function readLoginHandoff(): LoginHandoff | null {
  const codeVerifier = window.sessionStorage.getItem(VERIFIER_KEY)
  const state = window.sessionStorage.getItem(STATE_KEY)

  return codeVerifier === null || state === null ? null : { codeVerifier, state }
}

export function clearLoginHandoff() {
  window.sessionStorage.removeItem(VERIFIER_KEY)
  window.sessionStorage.removeItem(STATE_KEY)
}
