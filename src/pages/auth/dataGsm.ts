import { createCodeChallenge, createCodeVerifier, rememberCodeVerifier } from '@/lib/pkce'
import type { LoginNextStep } from '@/api/auth'
import { paths } from '@/routes/paths'

export const DATAGSM_AUTH_URL = import.meta.env.VITE_DATAGSM_AUTH_URL ?? ''

export const DATAGSM_CLIENT_ID = import.meta.env.VITE_DATAGSM_CLIENT_ID ?? ''

export const dataGsmRedirectUri = () => `${window.location.origin}${paths.authCallback}`

export const dataGsmConfigured = () => DATAGSM_AUTH_URL !== '' && DATAGSM_CLIENT_ID !== ''

export async function startDataGsmLogin() {
  const verifier = createCodeVerifier()
  const challenge = await createCodeChallenge(verifier)
  rememberCodeVerifier(verifier)

  const url = new URL(DATAGSM_AUTH_URL)
  url.searchParams.set('response_type', 'code')
  url.searchParams.set('client_id', DATAGSM_CLIENT_ID)
  url.searchParams.set('redirect_uri', dataGsmRedirectUri())
  url.searchParams.set('code_challenge', challenge)
  url.searchParams.set('code_challenge_method', 'S256')

  window.location.assign(url.toString())
}

export const pathAfterLogin = (nextStep: LoginNextStep) =>
  nextStep === 'TERMS_AGREEMENT' ? paths.signUpTerms : paths.home
