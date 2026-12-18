import { shallowRef } from 'vue'

import { ApiError } from '@/api/http'

/**
 * Tracks one form submission: pending state, per-field validation errors from the API (422)
 * and a form-level error for everything else.
 */
export function useFormSubmit() {
  const pending = shallowRef(false)
  const fieldErrors = shallowRef<Record<string, string>>({})
  const formError = shallowRef<string | null>(null)

  /** Runs the action; resolves to `true` when it succeeded. */
  async function submit(action: () => Promise<void>): Promise<boolean> {
    if (pending.value) return false

    pending.value = true
    fieldErrors.value = {}
    formError.value = null

    try {
      await action()
      return true
    } catch (error) {
      if (!(error instanceof ApiError)) {
        formError.value = 'Could not reach the server. Please try again.'
        return false
      }

      const messages: Record<string, string> = {}
      for (const [field, list] of Object.entries(error.errors)) {
        if (list[0]) messages[field] = list[0]
      }

      if (Object.keys(messages).length > 0) fieldErrors.value = messages
      else formError.value = error.message
      return false
    } finally {
      pending.value = false
    }
  }

  return { pending, fieldErrors, formError, submit }
}
