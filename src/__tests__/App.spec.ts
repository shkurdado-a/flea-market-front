import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'

import * as authApi from '@/api/auth'
import { ApiError } from '@/api/http'
import App from '@/App.vue'
import { createAppRouter } from '@/router'

vi.mock('@/api/auth')

const user = { id: 1, name: 'Alice', email: 'alice@example.com' }

async function mountApp(path: string) {
  // The guard runs on the first push, before the app installs Pinia, so activate it up front.
  const pinia = createPinia()
  setActivePinia(pinia)
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  const wrapper = mount(App, { global: { plugins: [pinia, router] } })
  await flushPromises()
  return { wrapper, router }
}

describe('App', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('shows the login link to a guest', async () => {
    vi.mocked(authApi.fetchMe).mockRejectedValue(new ApiError(401, 'Unauthenticated.'))

    const { wrapper } = await mountApp('/')

    expect(wrapper.find('h1').text()).toBe('Listings')
    expect(wrapper.find('nav').text()).toContain('Log in')
    expect(wrapper.find('nav').text()).not.toContain('Profile')
  })

  it('shows account links to a signed-in user and logs out', async () => {
    vi.mocked(authApi.fetchMe).mockResolvedValue(user)
    vi.mocked(authApi.logout).mockResolvedValue()

    const { wrapper, router } = await mountApp('/profile')

    expect(wrapper.find('h1').text()).toBe('Profile')
    expect(wrapper.find('nav').text()).toContain('Profile')

    await wrapper.find('nav button').trigger('click')
    await flushPromises()

    expect(authApi.logout).toHaveBeenCalledOnce()
    expect(router.currentRoute.value.name).toBe('home')
    expect(wrapper.find('nav').text()).toContain('Log in')
  })
})
