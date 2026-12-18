import { computed, shallowRef } from 'vue'
import { defineStore } from 'pinia'

import * as authApi from '@/api/auth'
import type { LoginPayload, RegisterPayload, UpdateProfilePayload, User } from '@/api/auth'
import { ApiError } from '@/api/http'

export const useAuthStore = defineStore('auth', () => {
  const user = shallowRef<User | null>(null)
  const isAuthenticated = computed(() => user.value !== null)

  let restoring: Promise<void> | null = null

  /** Restores the session from the cookie. Runs once; repeated calls share the result. */
  function restoreSession(): Promise<void> {
    restoring ??= authApi.fetchMe().then(
      (current) => {
        user.value = current
      },
      (error: unknown) => {
        user.value = null
        // Anything but "not signed in" (e.g. backend down) should be retried on next navigation.
        if (!(error instanceof ApiError && error.status === 401)) restoring = null
      },
    )
    return restoring
  }

  function setUser(next: User | null) {
    user.value = next
    restoring = Promise.resolve()
  }

  async function login(payload: LoginPayload) {
    setUser(await authApi.login(payload))
  }

  async function register(payload: RegisterPayload) {
    setUser(await authApi.register(payload))
  }

  async function logout() {
    try {
      await authApi.logout()
    } catch (error) {
      // An already expired session is as good as logged out.
      if (!(error instanceof ApiError && error.status === 401)) throw error
    }
    setUser(null)
  }

  async function updateProfile(payload: UpdateProfilePayload) {
    setUser(await authApi.updateProfile(payload))
  }

  return { user, isAuthenticated, restoreSession, login, register, logout, updateProfile }
})
