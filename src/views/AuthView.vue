<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

import LoginForm from '@/components/auth/LoginForm.vue'
import RegisterForm from '@/components/auth/RegisterForm.vue'

const route = useRoute()
const router = useRouter()

const isRegister = computed(() => route.name === 'register')

// Only same-site paths are accepted, so the query cannot send the user to another origin.
const redirectPath = computed(() => {
  const target = route.query.redirect
  return typeof target === 'string' && /^\/(?!\/)/.test(target) ? target : null
})

const tabQuery = computed(() => (redirectPath.value ? { redirect: redirectPath.value } : {}))

function onLoggedIn() {
  router.push(redirectPath.value ?? { name: 'home' })
}

function onRegistered() {
  router.push(redirectPath.value ?? { name: 'profile' })
}
</script>

<template>
  <main class="auth">
    <div class="auth-card card">
      <nav class="tabs" aria-label="Sign in or sign up">
        <RouterLink
          :to="{ name: 'login', query: tabQuery }"
          class="tab"
          exact-active-class="tab-active"
        >
          Log in
        </RouterLink>
        <RouterLink
          :to="{ name: 'register', query: tabQuery }"
          class="tab"
          exact-active-class="tab-active"
        >
          Sign up
        </RouterLink>
      </nav>

      <h1 class="visually-hidden">{{ isRegister ? 'Sign up' : 'Log in' }}</h1>

      <RegisterForm v-if="isRegister" @success="onRegistered" />
      <LoginForm v-else @success="onLoggedIn" />
    </div>
  </main>
</template>

<style scoped>
.auth {
  max-width: 440px;
  margin: 0 auto;
  padding: 48px 24px 64px;
}

.auth-card {
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tabs {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: var(--color-surface-muted);
  border-radius: 12px;
}

.tab {
  flex: 1;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 9px;
  color: var(--color-text-muted);
  font-size: 15px;
  font-weight: 500;
}

.tab-active {
  background: var(--color-surface);
  color: var(--color-text);
  font-weight: 600;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
</style>
