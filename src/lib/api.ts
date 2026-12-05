import axios, { AxiosError, type AxiosRequestConfig, type InternalAxiosRequestConfig } from 'axios'
import { isApiError, toApiError, isAuthError } from '@/lib/apiError'
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from '@/lib/authTokens'

export const CLIENT_PLATFORM = 'WEB'

export const CLIENT_VERSION = import.meta.env.VITE_CLIENT_VERSION ?? '1.0.0'

type RetriableConfig = InternalAxiosRequestConfig & { retriedAfterRefresh?: boolean }

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Client-Platform': CLIENT_PLATFORM,
    'X-Client-Version': CLIENT_VERSION,
  },
})

api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.set('Authorization', `Bearer ${token}`)
  return config
})

let refreshing: Promise<string | null> | null = null

async function refreshAccessToken() {
  const refreshToken = getRefreshToken()

  try {
    const { data } = await api.post<{ accessToken: string | null; refreshToken: string | null }>(
      '/auth/refresh',
      refreshToken ? { refreshToken } : {},
    )

    setTokens({ accessToken: data.accessToken, refreshToken: data.refreshToken })
    return data.accessToken
  } catch {
    clearTokens()
    return null
  }
}

const refreshOnce = () => {
  refreshing ??= refreshAccessToken().finally(() => {
    refreshing = null
  })
  return refreshing
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const apiError = toApiError(error.response?.status, error.response?.data)
    const config = error.config as RetriableConfig | undefined

    const canRetry =
      config !== undefined &&
      !config.retriedAfterRefresh &&
      isAuthError(apiError) &&
      config.url !== '/auth/refresh'

    if (canRetry) {
      const token = await refreshOnce()
      if (token) {
        config.retriedAfterRefresh = true
        return api.request(config)
      }
    }

    throw apiError
  },
)

export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await api.request<T>(config)
    return data
  } catch (error) {
    throw isApiError(error) ? error : toApiError(undefined, undefined)
  }
}
