import {
  ApiError,
  NETWORK_ERROR_CODE,
  UNKNOWN_ERROR_CODE,
  isApiError,
  isAuthError,
  toApiError,
} from '@/lib/apiError'

test('서버 에러 바디를 그대로 ApiError로 옮긴다', () => {
  const error = toApiError(400, {
    code: 'INVALID_REQUEST',
    message: '잘못된 요청입니다.',
    detail: { issues: [{ path: 'platform', message: 'Invalid option' }] },
    traceId: 'trace-1',
  })

  expect(isApiError(error)).toBe(true)
  expect(error.status).toBe(400)
  expect(error.code).toBe('INVALID_REQUEST')
  expect(error.message).toBe('잘못된 요청입니다.')
  expect(error.traceId).toBe('trace-1')
  expect(error.detail).toEqual({ issues: [{ path: 'platform', message: 'Invalid option' }] })
})

test('응답이 없으면 네트워크 오류로 본다', () => {
  const error = toApiError(undefined, undefined)

  expect(error.code).toBe(NETWORK_ERROR_CODE)
  expect(error.status).toBe(0)
  expect(error.message).toContain('서버에 연결하지 못했어요')
})

test('형식이 다른 에러 바디는 알 수 없는 오류로 본다', () => {
  const error = toApiError(500, '<html>500</html>')

  expect(error.code).toBe(UNKNOWN_ERROR_CODE)
  expect(error.status).toBe(500)
})

test('401이거나 인증 코드면 인증 오류로 본다', () => {
  expect(
    isAuthError(new ApiError(401, { code: 'AUTH_INVALID', message: '로그인이 필요합니다.' })),
  ).toBe(true)
  expect(isAuthError(new ApiError(200, { code: 'AUTH_EXPIRED', message: '만료' }))).toBe(true)
  expect(isAuthError(new ApiError(403, { code: 'FORBIDDEN', message: '권한 없음' }))).toBe(false)
})
