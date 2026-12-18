<script setup lang="ts">
import { computed, useId } from 'vue'

const {
  label,
  type = 'text',
  error,
  hint,
} = defineProps<{
  label: string
  type?: 'text' | 'email' | 'password'
  error?: string
  hint?: string
  placeholder?: string
  autocomplete?: string
  required?: boolean
}>()

const model = defineModel<string>({ required: true })

const id = useId()
const note = computed(() => error ?? hint)
const noteId = computed(() => (note.value ? `${id}-note` : undefined))
</script>

<template>
  <div class="field">
    <label :for="id" class="field-label">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      class="field-input"
      :class="{ 'field-input-invalid': error }"
      :type="type"
      :placeholder="placeholder"
      :autocomplete="autocomplete"
      :required="required"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="noteId"
    />
    <span v-if="note" :id="noteId" class="field-note" :class="{ 'field-note-error': error }">
      {{ note }}
    </span>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.field-label {
  font-size: 15px;
  font-weight: 600;
}

.field-input {
  height: 48px;
  padding: 0 14px;
  border: 1px solid var(--color-border-input);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  color: var(--color-text);
  font: inherit;
  font-size: 16px;
}

.field-input::placeholder {
  color: var(--color-text-subtle);
}

.field-input-invalid {
  border-color: var(--color-danger);
}

.field-note {
  font-size: 13px;
  line-height: 1.4;
  color: var(--color-text-subtle);
}

.field-note-error {
  color: var(--color-danger);
}
</style>
