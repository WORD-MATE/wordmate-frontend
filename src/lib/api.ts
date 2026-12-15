import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { isApiError, toApiError, isAuthError } from '@/lib/apiError'
import { clearSession, hasSession, markSignedIn } from '@/lib/session'

export const CLIENT_PLATFORM = 'WEB'

export const CLIENT_VERSION = import.meta.env.VITE_CLIENT_VERSION ?? '1.0.0'

export const REFRESH_REUSED_CODE = 'AUTH_REFRESH_REUSED'

type RetriableConfig = InternalAxiosRequestConfig & { retriedAfterRefresh?: boolean }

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

let refreshing: Promise<boolean> | null = null

async function refreshSession() {
  try {
    await api.post('/auth/refresh', {})
    markSignedIn()
    return true
  } catch (caught: unknown) {
    if (isApiError(caught) && isAuthError(caught)) clearSession()
    return false
  }
}

const refreshOnce = () => {
  if (refreshing) return refreshing

  const doRefresh = () =>
    refreshSession().finally(() => {
      refreshing = null
    })

  if (typeof navigator !== 'undefined' && 'locks' in navigator) {
    refreshing = new Promise<boolean>((resolve) => {
      navigator.locks.request('wm_refresh', async () => {
        resolve(await doRefresh())
      })
    })
  } else {
    refreshing = doRefresh()
  }

  return refreshing
}

api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isCancel(error)) throw error

    const axiosError = error as AxiosError
    const apiError = toApiError(axiosError.response?.status, axiosError.response?.data)
    const config = axiosError.config as RetriableConfig | undefined

    const canRetry =
      config !== undefined &&
      !config.retriedAfterRefresh &&
      hasSession() &&
      isAuthError(apiError) &&
      apiError.code !== REFRESH_REUSED_CODE &&
      !NO_REFRESH_URLS.includes(config.url ?? '')

    if (canRetry) {
      const refreshed = await refreshOnce()
      if (refreshed) {
        config.retriedAfterRefresh = true
        return api.request(config)
      }
    }

    if (apiError.code === REFRESH_REUSED_CODE) clearSession()

    throw apiError
  },
)

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await api.request<T>(config)
    return data
  } catch (error) {
    if (axios.isCancel(error)) throw error
    throw isApiError(error) ? error : toApiError(undefined, undefined)
  }
}
