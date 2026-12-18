import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'

import * as authApi from '@/api/auth'
import { ApiError } from '@/api/http'
import { createAppRouter } from '@/router'

vi.mock('@/api/auth')

const user = { id: 1, name: 'Alice', email: 'alice@example.com' }

async function navigate(path: string) {
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  return router.currentRoute.value
}

describe('router guards', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    setActivePinia(createPinia())
  })

  it('sends a guest from a protected page to login and remembers the target', async () => {
    vi.mocked(authApi.fetchMe).mockRejectedValue(new ApiError(401, 'Unauthenticated.'))

    const route = await navigate('/profile')

    expect(route.name).toBe('login')
    expect(route.query.redirect).toBe('/profile')
  })

  it('lets a signed-in user open a protected page', async () => {
    vi.mocked(authApi.fetchMe).mockResolvedValue(user)

    expect((await navigate('/profile')).name).toBe('profile')
  })

  it('sends a signed-in user away from the login and register pages', async () => {
    vi.mocked(authApi.fetchMe).mockResolvedValue(user)

    expect((await navigate('/login')).name).toBe('home')
    expect((await navigate('/register')).name).toBe('home')
  })

  it('treats an unreachable backend as a guest session', async () => {
    vi.mocked(authApi.fetchMe).mockRejectedValue(new TypeError('Failed to fetch'))

    expect((await navigate('/')).name).toBe('home')
    expect((await navigate('/profile')).name).toBe('login')
  })
})
