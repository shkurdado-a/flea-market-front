<script setup lang="ts">
import { shallowRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()

const loggingOut = shallowRef(false)

async function logout() {
  if (loggingOut.value) return
  loggingOut.value = true
  try {
    await auth.logout()
    await router.push({ name: 'home' })
  } finally {
    loggingOut.value = false
  }
}
</script>

<template>
  <header class="header">
    <div class="header-inner">
      <RouterLink :to="{ name: 'home' }" class="brand">
        <span class="brand-mark">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z" />
            <circle cx="7" cy="7" r="1.5" />
          </svg>
        </span>
        Flea Market
      </RouterLink>

      <nav class="nav" aria-label="Account">
        <template v-if="auth.isAuthenticated">
          <RouterLink :to="{ name: 'profile' }" class="nav-link">Profile</RouterLink>
          <button type="button" class="nav-link" :disabled="loggingOut" @click="logout">
            Log out
          </button>
        </template>
        <RouterLink v-else :to="{ name: 'login' }" class="nav-link">Log in</RouterLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
}

.header-inner {
  max-width: 1200px;
  margin: 0 auto;
  padding: 16px 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--color-text);
  font-weight: 700;
  font-size: 20px;
}

.brand:hover {
  color: var(--color-text);
}

.brand-mark {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.nav-link {
  padding: 12px 14px;
  border: 0;
  background: none;
  color: var(--color-primary);
  font: inherit;
  font-weight: 500;
  font-size: 15px;
  cursor: pointer;
}

.nav-link:hover {
  color: var(--color-primary-hover);
}
</style>
