import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { loginWithDataGsm } from '@/api/auth'
import { clearLoginHandoff, readLoginHandoff } from '@/lib/pkce'
import { dataGsmRedirectUri, pathAfterLogin } from '@/pages/auth/dataGsm'
import { paths } from '@/routes/paths'

export default function AuthCallbackPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [handoff] = useState(readLoginHandoff)
  const [exchangeFailed, setExchangeFailed] = useState(false)
  const exchangedRef = useRef(false)

  const code = params.get('code')
  const state = params.get('state')
  const denied = params.get('error') !== null
  const stateMismatch = handoff !== null && state !== handoff.state

  const error = denied
    ? 'DataGSM 로그인이 취소됐어요.'
    : code === null || handoff === null
      ? '로그인 정보가 없어 처음부터 다시 로그인해야 해요.'
      : stateMismatch
        ? '로그인 요청이 올바르지 않아요. 처음부터 다시 로그인해 주세요.'
        : exchangeFailed
          ? '로그인에 실패했어요. 다시 시도해 주세요.'
          : null

  useEffect(() => {
    if (denied || code === null || handoff === null) return

    if (stateMismatch) {
      clearLoginHandoff()
      return
    }

    if (exchangedRef.current) return

    exchangedRef.current = true

    loginWithDataGsm({
      code,
      codeVerifier: handoff.codeVerifier,
      redirectUri: dataGsmRedirectUri(),
    })
      .then((result) => {
        clearLoginHandoff()
        navigate(pathAfterLogin(result.nextStep), { replace: true })
      })
      .catch(() => {
        clearLoginHandoff()
        setExchangeFailed(true)
      })
  }, [code, denied, handoff, navigate, stateMismatch])

  return (
    <div className="bg-background flex min-h-dvh flex-col items-center justify-center gap-4 px-6">
      <p role="status" aria-live="polite" className="text-content text-base leading-6 font-bold">
        {error ?? '로그인 중이에요'}
      </p>

      {error !== null && (
        <Link
          to={paths.login}
          replace
          className="bg-background-subtle text-content flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
        >
          로그인으로 돌아가기
        </Link>
      )}
    </div>
  )
}
