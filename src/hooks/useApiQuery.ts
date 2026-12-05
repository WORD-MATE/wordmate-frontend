import { useCallback, useEffect, useRef, useState } from 'react'
import { asApiError, type ApiError } from '@/lib/apiError'

export type ApiQueryResult<T> = {
  data: T | null
  error: ApiError | null
  loading: boolean
  reload: () => void
}

export function useApiQuery<T>(key: string, fetcher: () => Promise<T>): ApiQueryResult<T> {
  const fetcherRef = useRef(fetcher)
  fetcherRef.current = fetcher

  const [nonce, setNonce] = useState(0)
  const [state, setState] = useState<{ data: T | null; error: ApiError | null; loading: boolean }>({
    data: null,
    error: null,
    loading: true,
  })

  useEffect(() => {
    let active = true
    setState((previous) => ({ ...previous, loading: true, error: null }))

    fetcherRef
      .current()
      .then((data) => {
        if (active) setState({ data, error: null, loading: false })
      })
      .catch((error: unknown) => {
        if (active) setState({ data: null, error: asApiError(error), loading: false })
      })

    return () => {
      active = false
    }
  }, [key, nonce])

  const reload = useCallback(() => setNonce((value) => value + 1), [])

  return { ...state, reload }
}
