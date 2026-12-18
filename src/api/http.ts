// Relative on purpose: the frontend and the API share one origin in every environment
// (the Vite dev server proxies these paths), so no address is baked into the build.
const API_BASE_URL = '/api/v1'
const CSRF_COOKIE_URL = '/sanctum/csrf-cookie'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE'

/** Error response from the API. `errors` holds per-field validation messages (422). */
export class ApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(status: number, message: string, errors: Record<string, string[]> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

function readXsrfToken(): string | null {
  const match = document.cookie.match(/(?:^|;\s*)XSRF-TOKEN=([^;]*)/)
  return match?.[1] ? decodeURIComponent(match[1]) : null
}

async function fetchCsrfCookie(): Promise<void> {
  await fetch(CSRF_COOKIE_URL, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
  })
}

function send(method: HttpMethod, path: string, body: unknown): Promise<Response> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const token = readXsrfToken()
  if (method !== 'GET' && token) headers['X-XSRF-TOKEN'] = token

  return fetch(`${API_BASE_URL}${path}`, {
    method,
    headers,
    credentials: 'same-origin',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}

/**
 * Calls the API with the session cookie. Mutating requests carry the CSRF token;
 * the token is fetched on first use and refreshed once if the backend rejects it (419).
 */
export async function request<T>(method: HttpMethod, path: string, body?: unknown): Promise<T> {
  const mutating = method !== 'GET'
  if (mutating && !readXsrfToken()) await fetchCsrfCookie()

  let response = await send(method, path, body)
  if (mutating && response.status === 419) {
    await fetchCsrfCookie()
    response = await send(method, path, body)
  }

  if (response.status === 204) return undefined as T

  const payload = await response.json().catch(() => null)
  if (!response.ok) {
    throw new ApiError(
      response.status,
      payload?.message ?? `Request failed (${response.status})`,
      payload?.errors ?? {},
    )
  }
  return payload as T
}
