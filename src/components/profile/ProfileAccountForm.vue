<script setup lang="ts">
import { reactive, shallowRef } from 'vue'

import FormField from '@/components/FormField.vue'
import { useFormSubmit } from '@/composables/useFormSubmit'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const { pending, fieldErrors, formError, submit } = useFormSubmit()

const form = reactive({ name: auth.user?.name ?? '', email: auth.user?.email ?? '' })
const saved = shallowRef(false)

async function onSubmit() {
  saved.value = false
  saved.value = await submit(() => auth.updateProfile({ ...form }))
}
</script>

<template>
  <form class="section card" novalidate @submit.prevent="onSubmit">
    <h2 class="section-title">Account</h2>

    <p v-if="formError" class="alert alert-error" role="alert">{{ formError }}</p>
    <p v-if="saved" class="alert alert-success" role="status">Profile saved.</p>

    <div class="row">
      <FormField
        v-model="form.name"
        class="row-item"
        label="Name"
        autocomplete="name"
        required
        :error="fieldErrors.name"
      />
      <FormField
        v-model="form.email"
        class="row-item"
        label="Login email"
        type="email"
        autocomplete="email"
        required
        :error="fieldErrors.email"
      />
    </div>
    <span class="section-note">Your login email is not shown to anyone.</span>

    <div>
      <button type="submit" class="button-primary" :disabled="pending">Save</button>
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

.section-note {
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-text-subtle);
}
</style>
