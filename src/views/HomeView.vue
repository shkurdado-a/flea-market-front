<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <main class="home">
    <h1 class="home-title">Listings</h1>
    <p class="home-lead">Buy and sell things near you. You can also give them away for free.</p>
    <p v-if="auth.user" class="home-lead">Signed in as {{ auth.user.name }}.</p>
  </main>
</template>

<style scoped>
.home {
  max-width: 1200px;
  margin: 0 auto;
  padding: 32px 24px 64px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.home-title {
  margin: 0;
  font-size: 32px;
  line-height: 1.2;
  font-weight: 700;
}

.home-lead {
  margin: 0;
  font-size: 16px;
  color: var(--color-text-muted);
}
</style>
