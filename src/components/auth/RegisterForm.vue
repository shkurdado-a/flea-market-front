<script setup lang="ts">
import { reactive } from 'vue'

import FormField from '@/components/FormField.vue'
import { useFormSubmit } from '@/composables/useFormSubmit'
import { useAuthStore } from '@/stores/auth'

const emit = defineEmits<{ success: [] }>()

const auth = useAuthStore()
const { pending, fieldErrors, formError, submit } = useFormSubmit()

const form = reactive({ name: '', email: '', password: '', password_confirmation: '' })

async function onSubmit() {
  if (await submit(() => auth.register({ ...form }))) emit('success')
}
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <p v-if="formError" class="alert alert-error" role="alert">{{ formError }}</p>

    <FormField
      v-model="form.name"
      label="Name"
      placeholder="What should we call you?"
      autocomplete="name"
      required
      :error="fieldErrors.name"
    />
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
      autocomplete="new-password"
      required
      hint="At least 8 characters, with upper and lower case letters."
      :error="fieldErrors.password"
    />
    <FormField
      v-model="form.password_confirmation"
      label="Repeat password"
      type="password"
      autocomplete="new-password"
      required
      :error="fieldErrors.password_confirmation"
    />

    <button type="submit" class="button-primary" :disabled="pending">Sign up</button>
  </form>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
</style>
