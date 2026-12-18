<script setup lang="ts">
import { reactive, shallowRef } from 'vue'

import { updatePassword } from '@/api/auth'
import FormField from '@/components/FormField.vue'
import { useFormSubmit } from '@/composables/useFormSubmit'

const { pending, fieldErrors, formError, submit } = useFormSubmit()

const emptyForm = () => ({ current_password: '', password: '', password_confirmation: '' })
const form = reactive(emptyForm())
const saved = shallowRef(false)

async function onSubmit() {
  saved.value = false
  saved.value = await submit(() => updatePassword({ ...form }))
  if (saved.value) Object.assign(form, emptyForm())
}
</script>

<template>
  <form class="section card" novalidate @submit.prevent="onSubmit">
    <h2 class="section-title">Password</h2>

    <p v-if="formError" class="alert alert-error" role="alert">{{ formError }}</p>
    <p v-if="saved" class="alert alert-success" role="status">Password changed.</p>

    <FormField
      v-model="form.current_password"
      class="narrow"
      label="Current password"
      type="password"
      autocomplete="current-password"
      required
      :error="fieldErrors.current_password"
    />
    <div class="row">
      <FormField
        v-model="form.password"
        class="row-item"
        label="New password"
        type="password"
        autocomplete="new-password"
        required
        hint="At least 8 characters, with upper and lower case letters."
        :error="fieldErrors.password"
      />
      <FormField
        v-model="form.password_confirmation"
        class="row-item"
        label="Repeat new password"
        type="password"
        autocomplete="new-password"
        required
        :error="fieldErrors.password_confirmation"
      />
    </div>

    <div>
      <button type="submit" class="button-primary" :disabled="pending">Change password</button>
    </div>
  </form>
</template>

<style scoped>
.section {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.section-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}

.row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.row-item {
  flex: 1 1 260px;
}

.narrow {
  max-width: 348px;
}
</style>
