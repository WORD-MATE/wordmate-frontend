const VERIFIER_KEY = 'wordmate.pkceVerifier'

const base64Url = (bytes: Uint8Array) => {
  let binary = ''
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte)
  })

  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function createCodeVerifier() {
  const bytes = new Uint8Array(32)
  window.crypto.getRandomValues(bytes)
  return base64Url(bytes)
}

export async function createCodeChallenge(verifier: string) {
  const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))
  return base64Url(new Uint8Array(digest))
}

export function rememberCodeVerifier(verifier: string) {
  window.sessionStorage.setItem(VERIFIER_KEY, verifier)
}

export function takeCodeVerifier() {
  const verifier = window.sessionStorage.getItem(VERIFIER_KEY)
  window.sessionStorage.removeItem(VERIFIER_KEY)
  return verifier
}
