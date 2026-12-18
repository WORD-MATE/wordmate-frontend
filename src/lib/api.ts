import axios, { type AxiosRequestConfig } from 'axios'
import { toApiError, isApiError } from '@/lib/apiError'
import { clearSession, hasSession, markSignedIn } from '@/lib/session'

export const CLIENT_PLATFORM = 'WEB'
export const CLIENT_VERSION = '1.0.0'

const NO_REFRESH_URLS = ['/auth/refresh', '/auth/datagsm', '/auth/logout']

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Platform': CLIENT_PLATFORM,
    'X-Client-Version': CLIENT_VERSION,
  },
})

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await api.request<T>(config)
  return response.data
}

let refreshPromise: Promise<boolean> | null = null

function refreshWithLock(): Promise<boolean> {
  if (refreshPromise) return refreshPromise

  const doRefresh = async (): Promise<boolean> => {
    try {
      await api.post('/auth/refresh', {})
      markSignedIn()
      return true
    } catch (err: unknown) {
      const status = isApiError(err)
        ? err.status
        : axios.isAxiosError(err)
          ? err.response?.status
          : undefined
      const code = isApiError(err)
        ? err.code
        : axios.isAxiosError(err)
          ? err.response?.data?.code
          : undefined
      if (status === 401 || (typeof code === 'string' && code.startsWith('AUTH_'))) {
        clearSession()
      }
      return false
    } finally {
      refreshPromise = null
    }
  }

  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    refreshPromise = new Promise<boolean>((resolve) => {
      navigator.locks.request('wm_refresh', async () => {
        if (!hasSession()) {
          refreshPromise = null
          resolve(false)
          return
        }
        resolve(await doRefresh())
      })
    })
  } else {
    refreshPromise = doRefresh()
  }

  return refreshPromise!
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status as number | undefined
    const body = error.response?.data
    const apiError = toApiError(status, body)

    const original = error.config
    const url = original?.url ?? ''

    if (apiError.code === 'AUTH_REFRESH_REUSED') {
      clearSession()
      return Promise.reject(apiError)
    }

    const canRetry =
      status === 401 &&
      !original._retry &&
      hasSession() &&
      !NO_REFRESH_URLS.some((p) => url.includes(p))

    if (!canRetry) return Promise.reject(apiError)

    original._retry = true
    const ok = await refreshWithLock()
    if (!ok) return Promise.reject(apiError)
    return api(original)
  },
)
