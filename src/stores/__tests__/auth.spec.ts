import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import * as authApi from '@/api/auth'
import { ApiError } from '@/api/http'
import { useAuthStore } from '@/stores/auth'

vi.mock('@/api/auth')

const user = { id: 1, name: 'Alice', email: 'alice@example.com' }

describe('auth store', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    setActivePinia(createPinia())
  })

  it('restores the session once', async () => {
    vi.mocked(authApi.fetchMe).mockResolvedValue(user)
    const auth = useAuthStore()

    await Promise.all([auth.restoreSession(), auth.restoreSession()])
    await auth.restoreSession()

    expect(auth.user).toEqual(user)
    expect(auth.isAuthenticated).toBe(true)
    expect(authApi.fetchMe).toHaveBeenCalledOnce()
  })

  it('stays a guest after a 401 without asking again', async () => {
    vi.mocked(authApi.fetchMe).mockRejectedValue(new ApiError(401, 'Unauthenticated.'))
    const auth = useAuthStore()

    await auth.restoreSession()
    await auth.restoreSession()

    expect(auth.isAuthenticated).toBe(false)
    expect(authApi.fetchMe).toHaveBeenCalledOnce()
  })

  it('retries restoring after a network failure', async () => {
    vi.mocked(authApi.fetchMe).mockRejectedValueOnce(new TypeError('Failed to fetch'))
    vi.mocked(authApi.fetchMe).mockResolvedValueOnce(user)
    const auth = useAuthStore()

    await auth.restoreSession()
    expect(auth.isAuthenticated).toBe(false)

    await auth.restoreSession()
    expect(auth.user).toEqual(user)
  })

  it('stores the user on login and does not restore afterwards', async () => {
    vi.mocked(authApi.login).mockResolvedValue(user)
    const auth = useAuthStore()

    await auth.login({ email: user.email, password: 'Secret123' })
    await auth.restoreSession()

    expect(auth.user).toEqual(user)
    expect(authApi.fetchMe).not.toHaveBeenCalled()
  })

  it('keeps the guest state when login fails', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new ApiError(422, 'Invalid', { email: ['Wrong'] }))
    const auth = useAuthStore()

    await expect(auth.login({ email: user.email, password: 'nope' })).rejects.toBeInstanceOf(
      ApiError,
    )
    expect(auth.isAuthenticated).toBe(false)
  })

  it('clears the user on logout, also when the session already expired', async () => {
    vi.mocked(authApi.login).mockResolvedValue(user)
    vi.mocked(authApi.logout).mockRejectedValue(new ApiError(401, 'Unauthenticated.'))
    const auth = useAuthStore()
    await auth.login({ email: user.email, password: 'Secret123' })

    await auth.logout()

    expect(auth.user).toBeNull()
  })

  it('keeps the user when logout fails for another reason', async () => {
    vi.mocked(authApi.login).mockResolvedValue(user)
    vi.mocked(authApi.logout).mockRejectedValue(new ApiError(500, 'Server Error'))
    const auth = useAuthStore()
    await auth.login({ email: user.email, password: 'Secret123' })

    await expect(auth.logout()).rejects.toBeInstanceOf(ApiError)
    expect(auth.user).toEqual(user)
  })

  it('replaces the user after a profile update', async () => {
    const renamed = { ...user, name: 'Alicia' }
    vi.mocked(authApi.login).mockResolvedValue(user)
    vi.mocked(authApi.updateProfile).mockResolvedValue(renamed)
    const auth = useAuthStore()
    await auth.login({ email: user.email, password: 'Secret123' })

    await auth.updateProfile({ name: 'Alicia', email: user.email })

    expect(auth.user).toEqual(renamed)
  })
})
