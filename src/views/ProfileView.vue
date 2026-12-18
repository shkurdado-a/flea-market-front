<script setup lang="ts">
import ProfileAccountForm from '@/components/profile/ProfileAccountForm.vue'
import ProfilePasswordForm from '@/components/profile/ProfilePasswordForm.vue'
</script>

<template>
  <main class="profile">
    <h1 class="profile-title">Profile</h1>
    <ProfileAccountForm />
    <ProfilePasswordForm />
  </main>
</template>

<style scoped>
.profile {
  max-width: 760px;
  margin: 0 auto;
  padding: 32px 24px 64px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-title {
  margin: 0;
  font-size: 30px;
  line-height: 1.2;
  font-weight: 700;
}
</style>
