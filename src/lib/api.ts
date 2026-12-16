import axios, { type AxiosRequestConfig } from 'axios'
import { clearSession, hasSession, markSignedIn } from '@/lib/auth'

export const CLIENT_PLATFORM = 'WEB'
export const CLIENT_VERSION = '1.0.0'

const NO_REFRESH_URLS = ['/auth/refresh', '/auth/datagsm', '/auth/logout']

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Platform': 'WEB',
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
      await axios.post(
        `${import.meta.env.VITE_API_BASE_URL}/auth/refresh`,
        {},
        {
          withCredentials: true,
          headers: { 'Content-Type': 'application/json', 'X-Client-Platform': 'WEB' },
        },
      )
      markSignedIn()
      return true
    } catch (err: unknown) {
      const status = axios.isAxiosError(err) ? err.response?.status : undefined
      const code = axios.isAxiosError(err) ? err.response?.data?.code : undefined
      if (status === 401 || (typeof code === 'string' && code.startsWith('AUTH_'))) {
        clearSession()
        window.location.href = '/login'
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

    const original = error.config
    const url = original?.url ?? ''
    const canRetry =
      error.response?.status === 401 &&
      !original._retry &&
      hasSession() &&
      !NO_REFRESH_URLS.some((p) => url.includes(p))

    if (!canRetry) return Promise.reject(error)

    original._retry = true
    const ok = await refreshWithLock()
    if (!ok) return Promise.reject(error)
    return api(original)
  },
)
