<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { authState, signOut } from '../lib/auth'

const router = useRouter()

const viewer = computed(() => authState.viewer)
const joinedOn = computed(() => {
  if (!viewer.value) {
    return 'Unknown'
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(viewer.value.createdAt))
})

async function handleSignOut() {
  await signOut()
  await router.push('/login')
}
</script>

<template>
  <section class="page-card">
    <p class="eyebrow">Protected route</p>
    <h2 class="page-title">Your authenticated workspace.</h2>
    <p class="page-copy">
      The route guard, token persistence, and `me` query are all active now. Post creation is the
      next layer on top of this authenticated shell.
    </p>

    <div class="meta-grid">
      <div class="meta-item">
        <span>Email</span>
        <strong>{{ viewer?.email ?? 'Unavailable' }}</strong>
      </div>
      <div class="meta-item">
        <span>Account created</span>
        <strong>{{ joinedOn }}</strong>
      </div>
      <div class="meta-item">
        <span>Session status</span>
        <strong>{{ authState.status }}</strong>
      </div>
    </div>

    <div class="split-panel">
      <div class="mini-card">
        <h3>Composer shell</h3>
        <form class="stacked-form" @submit.prevent>
          <label class="field">
            <span>Write a post</span>
            <textarea
              disabled
              placeholder="Publishing is the next feature slice after authentication."
            />
          </label>

          <div class="button-row">
            <button class="primary-button" type="submit" disabled>Publishing comes next</button>
          </div>
        </form>
      </div>

      <div class="mini-card">
        <h3>Auth checkpoint</h3>
        <p>
          You are inside the protected area now, which means registration, login, token restore,
          and route protection are wired end to end.
        </p>
        <div class="button-row">
          <button class="secondary-button" type="button" @click="handleSignOut">Sign out</button>
        </div>
      </div>
    </div>
  </section>
</template>
