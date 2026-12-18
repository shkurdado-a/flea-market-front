import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Mock } from 'vitest'

import { ApiError, request } from '@/api/http'

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

function clearXsrfCookie() {
  document.cookie = 'XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'
}

function calls(fetchMock: Mock<typeof fetch>) {
  return fetchMock.mock.calls.map(([url, init]) => ({
    url: String(url),
    method: init?.method ?? 'GET',
    headers: (init?.headers ?? {}) as Record<string, string>,
  }))
}

describe('request', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
    clearXsrfCookie()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends GET to the relative API path without a CSRF round trip', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { data: { id: 1 } }))

    const result = await request<{ data: { id: number } }>('GET', '/me')

    expect(result.data.id).toBe(1)
    expect(fetchMock).toHaveBeenCalledOnce()
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/v1/me')
    expect(fetchMock.mock.calls[0]?.[1]).toMatchObject({
      method: 'GET',
      credentials: 'same-origin',
    })
  })

  it('fetches the CSRF cookie before the first mutating request and sends the token', async () => {
    fetchMock.mockImplementation(async (url) => {
      if (String(url).endsWith('/sanctum/csrf-cookie')) {
        document.cookie = 'XSRF-TOKEN=abc%3D; path=/'
        return new Response(null, { status: 204 })
      }
      return jsonResponse(200, { data: { id: 1 } })
    })

    await request('POST', '/login', { email: 'a@b.c', password: 'x' })

    const [csrf, login] = calls(fetchMock)
    expect(csrf?.url).toBe('/sanctum/csrf-cookie')
    expect(login?.url).toBe('/api/v1/login')
    expect(login?.headers['X-XSRF-TOKEN']).toBe('abc=')
    expect(login?.headers['Content-Type']).toBe('application/json')
  })

  it('refreshes the CSRF token once and retries after a 419', async () => {
    document.cookie = 'XSRF-TOKEN=stale; path=/'
    let logoutAttempts = 0
    fetchMock.mockImplementation(async (url) => {
      if (String(url).endsWith('/sanctum/csrf-cookie')) {
        document.cookie = 'XSRF-TOKEN=fresh; path=/'
        return new Response(null, { status: 204 })
      }
      logoutAttempts += 1
      return logoutAttempts === 1
        ? jsonResponse(419, { message: 'CSRF token mismatch.' })
        : new Response(null, { status: 204 })
    })

    await expect(request('POST', '/logout')).resolves.toBeUndefined()

    const sent = calls(fetchMock)
    expect(sent.map((call) => call.headers['X-XSRF-TOKEN'])).toEqual(['stale', undefined, 'fresh'])
  })

  it('throws ApiError with field errors on a validation failure', async () => {
    document.cookie = 'XSRF-TOKEN=token; path=/'
    fetchMock.mockResolvedValue(
      jsonResponse(422, { message: 'Invalid data.', errors: { email: ['Taken.'] } }),
    )

    const error = await request('POST', '/register', {}).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 422,
      message: 'Invalid data.',
      errors: { email: ['Taken.'] },
    })
  })

  it('throws ApiError with a fallback message when the body is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<html>oops</html>', { status: 500 }))

    await expect(request('GET', '/me')).rejects.toMatchObject({
      status: 500,
      message: 'Request failed (500)',
      errors: {},
    })
  })
})
