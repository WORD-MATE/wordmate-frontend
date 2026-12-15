export type ApiErrorBody = {
  code: string
  message: string
  detail?: unknown
  traceId?: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly detail: unknown
  readonly traceId?: string

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code
    this.detail = body.detail
    this.traceId = body.traceId
  }
}

export const isApiError = (error: unknown): error is ApiError => error instanceof ApiError

export const isApiErrorBody = (value: unknown): value is ApiErrorBody => {
  if (!value || typeof value !== 'object') return false
  const { code, message } = value as Partial<ApiErrorBody>
  return typeof code === 'string' && typeof message === 'string'
}

export const NETWORK_ERROR_CODE = 'NETWORK_ERROR'
export const UNKNOWN_ERROR_CODE = 'UNKNOWN_ERROR'

const fallbackMessage: Record<string, string> = {
  [NETWORK_ERROR_CODE]: '서버에 연결하지 못했어요. 잠시 뒤 다시 시도해주세요.',
  [UNKNOWN_ERROR_CODE]: '알 수 없는 오류가 발생했어요.',
}

export function toApiError(status: number | undefined, body: unknown): ApiError {
  if (isApiErrorBody(body)) return new ApiError(status ?? 0, body)

  const code = status === undefined ? NETWORK_ERROR_CODE : UNKNOWN_ERROR_CODE
  return new ApiError(status ?? 0, { code, message: fallbackMessage[code] })
}

export const AUTH_ERROR_CODES = [
  'AUTH_INVALID',
  'AUTH_EXPIRED',
  'AUTH_REQUIRED',
  'AUTH_REFRESH_EXPIRED',
  'AUTH_REFRESH_REUSED',
] as const

export const isAuthError = (error: ApiError) =>
  error.status === 401 || (AUTH_ERROR_CODES as readonly string[]).includes(error.code)

export const asApiError = (error: unknown) =>
  isApiError(error) ? error : toApiError(undefined, error)
