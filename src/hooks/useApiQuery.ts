import { useCallback, useEffect, useRef, useState } from 'react'
import { asApiError, type ApiError } from '@/lib/apiError'

export type ApiQueryResult<T> = {
  data: T | null
  error: ApiError | null
  loading: boolean
  reload: () => void
}

type Settled<T> = {
  key: string
  nonce: number
  data: T | null
  error: ApiError | null
}

export function useApiQuery<T>(key: string, fetcher: () => Promise<T>): ApiQueryResult<T> {
  const fetcherRef = useRef(fetcher)

  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const [nonce, setNonce] = useState(0)
  const [settled, setSettled] = useState<Settled<T> | null>(null)

  useEffect(() => {
    let active = true

    fetcherRef
      .current()
      .then((data) => {
        if (active) setSettled({ key, nonce, data, error: null })
      })
      .catch((caught: unknown) => {
        if (active) setSettled({ key, nonce, data: null, error: asApiError(caught) })
      })

    return () => {
      active = false
    }
  }, [key, nonce])

  const reload = useCallback(() => setNonce((value) => value + 1), [])
  const fresh = settled !== null && settled.key === key && settled.nonce === nonce
  const stale = settled !== null && settled.key === key && !fresh

  return {
    data: fresh ? settled.data : stale ? settled.data : null,
    error: fresh ? settled.error : null,
    loading: !fresh,
    reload,
  }
}
