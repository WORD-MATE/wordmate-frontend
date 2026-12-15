import { CanceledError } from 'axios'
import type { AxiosAdapter, AxiosRequestConfig, AxiosResponse } from 'axios'
import { CLIENT_PLATFORM, CLIENT_VERSION, api, request } from '@/lib/api'
import { isApiError } from '@/lib/apiError'
import { clearSession, hasSession, markSignedIn } from '@/lib/session'

type Reply = { status: number; data: unknown }

const calls: AxiosRequestConfig[] = []
let replies: Reply[] = []

const adapter: AxiosAdapter = async (config) => {
  calls.push(config)
  const reply = replies.shift() ?? { status: 404, data: { code: 'NOT_FOUND', message: '없음' } }
  const response = { data: reply.data, status: reply.status, config } as AxiosResponse

  if (reply.status >= 400) {
    const error = Object.assign(new Error('request failed'), {
      isAxiosError: true,
      config,
      response,
    })
    throw error
  }

  return response
}

const queue = (...next: Reply[]) => {
  replies = next
}

const header = (index: number, name: string) => {
  const headers = calls[index].headers as Record<string, unknown> | undefined
  return headers?.[name]
}

beforeEach(() => {
  api.defaults.adapter = adapter
  calls.length = 0
  replies = []
  clearSession()
})

test('모든 요청에 클라이언트 헤더를 붙인다', async () => {
  queue({ status: 200, data: [] })

  await request({ method: 'GET', url: '/faqs' })

  expect(header(0, 'X-Client-Platform')).toBe(CLIENT_PLATFORM)
  expect(header(0, 'X-Client-Version')).toBe(CLIENT_VERSION)
})

test('토큰은 쿠키로 오가므로 Authorization을 붙이지 않는다', async () => {
  markSignedIn()
  queue({ status: 200, data: {} })

  await request({ method: 'GET', url: '/home' })

  expect(header(0, 'Authorization')).toBeUndefined()
  expect(api.defaults.withCredentials).toBe(true)
})

test('서버 에러를 ApiError로 바꿔 던진다', async () => {
  queue({
    status: 400,
    data: {
      code: 'INVALID_REQUEST',
      message: '잘못된 요청입니다.',
      detail: null,
      traceId: 'trace-9',
    },
  })

  await expect(request({ method: 'GET', url: '/notices' })).rejects.toMatchObject({
    name: 'ApiError',
    status: 400,
    code: 'INVALID_REQUEST',
    traceId: 'trace-9',
  })
})

test('401이면 쿠키로 재발급하고 원요청을 한 번 더 보낸다', async () => {
  markSignedIn()
  queue(
    { status: 401, data: { code: 'AUTH_EXPIRED', message: '만료됐습니다.' } },
    { status: 200, data: { accessToken: null, refreshToken: null, expiresIn: 900 } },
    { status: 200, data: { ok: true } },
  )

  await expect(request({ method: 'GET', url: '/home' })).resolves.toEqual({ ok: true })

  expect(calls.map((call) => call.url)).toEqual(['/home', '/auth/refresh', '/home'])
  expect(calls[1].data).toBe('{}')
  expect(hasSession()).toBe(true)
})

test('재발급이 거부되면 세션을 비우고 원래 에러를 올린다', async () => {
  markSignedIn()
  queue(
    { status: 401, data: { code: 'AUTH_EXPIRED', message: '만료됐습니다.' } },
    { status: 401, data: { code: 'AUTH_INVALID', message: '다시 로그인해주세요.' } },
  )

  const error = await request({ method: 'GET', url: '/home' }).catch((caught: unknown) => caught)

  expect(isApiError(error) && error.code).toBe('AUTH_EXPIRED')
  expect(hasSession()).toBe(false)
})

test('재발급이 네트워크·서버 오류로 실패하면 세션을 유지한다', async () => {
  markSignedIn()
  queue(
    { status: 401, data: { code: 'AUTH_EXPIRED', message: '만료됐습니다.' } },
    { status: 503, data: { code: 'SERVER_ERROR', message: '잠시 뒤 다시 시도해주세요.' } },
  )

  await expect(request({ method: 'GET', url: '/home' })).rejects.toMatchObject({
    code: 'AUTH_EXPIRED',
  })

  expect(hasSession()).toBe(true)
})

test('재발급 뒤에도 401이면 다시 재발급하지 않는다', async () => {
  markSignedIn()
  queue(
    { status: 401, data: { code: 'AUTH_EXPIRED', message: '만료됐습니다.' } },
    { status: 200, data: { accessToken: null, refreshToken: null, expiresIn: 900 } },
    { status: 401, data: { code: 'AUTH_EXPIRED', message: '만료됐습니다.' } },
  )

  await expect(request({ method: 'GET', url: '/home' })).rejects.toMatchObject({
    code: 'AUTH_EXPIRED',
  })

  expect(calls.filter((call) => call.url === '/auth/refresh')).toHaveLength(1)
})

test('리프레시 토큰 재사용이 감지되면 재발급하지 않고 세션을 비운다', async () => {
  markSignedIn()
  queue({ status: 401, data: { code: 'AUTH_REFRESH_REUSED', message: '다시 로그인해주세요.' } })

  await expect(request({ method: 'GET', url: '/home' })).rejects.toMatchObject({
    code: 'AUTH_REFRESH_REUSED',
  })

  expect(calls.map((call) => call.url)).toEqual(['/home'])
  expect(hasSession()).toBe(false)
})

test('로그인·로그아웃 요청의 401은 재발급을 시도하지 않는다', async () => {
  markSignedIn()
  queue({ status: 401, data: { code: 'AUTH_INVALID', message: '코드가 올바르지 않습니다.' } })

  await expect(
    request({ method: 'POST', url: '/auth/datagsm', data: { code: 'c' } }),
  ).rejects.toMatchObject({ code: 'AUTH_INVALID' })

  expect(calls.map((call) => call.url)).toEqual(['/auth/datagsm'])
})

test('요청을 취소하면 네트워크 오류로 바꾸지 않는다', async () => {
  api.defaults.adapter = async () => {
    throw new CanceledError('취소됨')
  }

  const error = await request({ method: 'GET', url: '/home' }).catch((caught: unknown) => caught)

  expect(error).toBeInstanceOf(CanceledError)
  expect(isApiError(error)).toBe(false)
})
