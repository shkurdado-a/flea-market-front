import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'

import * as authApi from '@/api/auth'
import { ApiError } from '@/api/http'
import LoginForm from '@/components/auth/LoginForm.vue'

vi.mock('@/api/auth')

const user = { id: 1, name: 'Alice', email: 'alice@example.com' }

async function fillAndSubmit() {
  const wrapper = mount(LoginForm, { global: { plugins: [createPinia()] } })
  await wrapper.find('input[type="email"]').setValue(user.email)
  await wrapper.find('input[type="password"]').setValue('Secret123')
  await wrapper.find('form').trigger('submit')
  await flushPromises()
  return wrapper
}

describe('LoginForm', () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  it('submits the credentials and reports success', async () => {
    vi.mocked(authApi.login).mockResolvedValue(user)

    const wrapper = await fillAndSubmit()

    expect(authApi.login).toHaveBeenCalledWith({
      email: user.email,
      password: 'Secret123',
      remember: false,
    })
    expect(wrapper.emitted('success')).toHaveLength(1)
  })

  it('shows validation errors next to the fields', async () => {
    vi.mocked(authApi.login).mockRejectedValue(
      new ApiError(422, 'Invalid', { email: ['These credentials do not match our records.'] }),
    )

    const wrapper = await fillAndSubmit()

    expect(wrapper.text()).toContain('These credentials do not match our records.')
    expect(wrapper.find('input[type="email"]').attributes('aria-invalid')).toBe('true')
    expect(wrapper.emitted('success')).toBeUndefined()
  })

  it('shows a form-level error for other API failures', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new ApiError(429, 'Too many attempts.'))

    const wrapper = await fillAndSubmit()

    expect(wrapper.find('[role="alert"]').text()).toBe('Too many attempts.')
  })

  it('shows a generic error when the server is unreachable', async () => {
    vi.mocked(authApi.login).mockRejectedValue(new TypeError('Failed to fetch'))

    const wrapper = await fillAndSubmit()

    expect(wrapper.find('[role="alert"]').text()).toContain('Could not reach the server')
  })
})
