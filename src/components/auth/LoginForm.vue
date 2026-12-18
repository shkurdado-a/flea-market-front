<script setup lang="ts">
import { reactive } from 'vue'

import FormField from '@/components/FormField.vue'
import { useFormSubmit } from '@/composables/useFormSubmit'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits<{ success: [] }>()

const auth = useAuthStore()
const { pending, fieldErrors, formError, submit } = useFormSubmit()

const form = reactive({ email: '', password: '', remember: false })

async function onSubmit() {
  if (await submit(() => auth.login({ ...form }))) emit('success')
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <p v-if="formError" class="alert alert-error" role="alert">{{ formError }}</p>

    <FormField
      v-model="form.email"
      label="Email"
      type="email"
      placeholder="you@example.com"
      autocomplete="email"
      required
      :error="fieldErrors.email"
    />
    <FormField
      v-model="form.password"
      label="Password"
      type="password"
      autocomplete="current-password"
      required
      :error="fieldErrors.password"
    />

    <label class="remember">
      <input v-model="form.remember" type="checkbox" class="remember-box" />
      Remember me
    </label>

    <button type="submit" class="button-primary" :disabled="pending">Log in</button>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.remember {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  cursor: pointer;
}

.remember-box {
  width: 18px;
  height: 18px;
  accent-color: var(--color-primary);
}
</style>
