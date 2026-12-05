import { useCallback, useEffect, useRef, useState } from 'react'
import { asApiError, type ApiError } from '@/lib/apiError'

export type ApiMutationResult<TArgs extends unknown[], TResult> = {
  run: (...args: TArgs) => Promise<TResult | null>
  data: TResult | null
  pending: boolean
  error: ApiError | null
  reset: () => void
}

export function useApiMutation<TArgs extends unknown[], TResult>(
  mutate: (...args: TArgs) => Promise<TResult>,
): ApiMutationResult<TArgs, TResult> {
  const mutateRef = useRef(mutate)

  useEffect(() => {
    mutateRef.current = mutate
  })

  const [pending, setPending] = useState(false)
  const [data, setData] = useState<TResult | null>(null)
  const [error, setError] = useState<ApiError | null>(null)

  const run = useCallback(async (...args: TArgs) => {
    setPending(true)
    setError(null)

    try {
      const result = await mutateRef.current(...args)
      setData(result)
      return result
    } catch (caught: unknown) {
      setError(asApiError(caught))
      return null
    } finally {
      setPending(false)
    }
  }, [])

  const reset = useCallback(() => {
    setError(null)
    setData(null)
  }, [])

  return { run, data, pending, error, reset }
}
