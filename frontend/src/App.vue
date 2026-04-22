<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import { useRouter } from 'vue-router'
import { authState, signOut } from './lib/auth'

const router = useRouter()

const navItems = [
  {
    to: '/login',
    label: 'Log In',
    caption: 'Sign in flow and session handling live here.',
  },
  {
    to: '/register',
    label: 'Register',
    caption: 'Account creation and validation start here.',
  },
  {
    to: '/posts',
    label: 'Posts',
    caption: 'Protected workspace for composing and reading posts.',
  },
]

const isAuthenticated = computed(() => authState.status === 'authenticated')
const isCheckingAuth = computed(() => authState.status === 'checking')
const viewerEmail = computed(() => authState.viewer?.email ?? 'Guest')

const sessionTitle = computed(() => {
  if (isCheckingAuth.value) {
    return 'Checking your session'
  }

  if (isAuthenticated.value) {
    return 'Signed in'
  }

  return 'Ready for sign-in'
})

const sessionCopy = computed(() => {
  if (isCheckingAuth.value) {
    return 'The app is validating any saved token before routing you into the protected workspace.'
  }

  if (isAuthenticated.value) {
    return 'Your token is loaded and the posts workspace is now available.'
  }

  return 'Create an account or log in to move from the public shell into the authenticated writing flow.'
})

async function handleSignOut() {
  await signOut()
  await router.push('/login')
}
</script>

<template>
  <div class="app-shell">
    <aside class="app-shell__rail">
      <div class="brand-panel">
        <p class="brand-panel__eyebrow">RPG Assignment</p>
        <h1>Realtime publishing for a small team.</h1>
        <p class="brand-panel__copy">
          The starter template is gone. This shell now reflects the actual product surface so the
          next slices can focus on behavior, data flow, and polish instead of layout churn.
        </p>
      </div>

      <nav class="nav-stack" aria-label="Primary">
        <RouterLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-stack__item"
        >
          <strong>{{ item.label }}</strong>
          <span>{{ item.caption }}</span>
        </RouterLink>
      </nav>

      <section class="checkpoint">
        <p class="checkpoint__label">Foundation</p>
        <h2>Application shell is in place</h2>
        <p>
          Local dev now targets <code>127.0.0.1:5173</code>, and the frontend routes align to the
          assignment: login, registration, and the posts workspace.
        </p>
      </section>

      <section class="checkpoint">
        <p class="checkpoint__label">Session</p>
        <h2>{{ sessionTitle }}</h2>
        <p>{{ sessionCopy }}</p>

        <p v-if="isAuthenticated" class="session-email">{{ viewerEmail }}</p>

        <div v-if="!isCheckingAuth" class="button-row session-actions">
          <RouterLink v-if="!isAuthenticated" class="secondary-button" to="/login">
            Open login
          </RouterLink>
          <RouterLink v-if="!isAuthenticated" class="secondary-button" to="/register">
            Create account
          </RouterLink>
          <button v-if="isAuthenticated" class="secondary-button" type="button" @click="handleSignOut">
            Sign out
          </button>
        </div>
      </section>
    </aside>

    <main class="app-shell__workspace">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  display: grid;
  gap: 1.5rem;
  min-height: 100vh;
  align-items: start;
}

.app-shell__rail,
.app-shell__workspace {
  min-width: 0;
}

.app-shell__rail {
  display: grid;
  gap: 1.25rem;
}

.brand-panel,
.checkpoint {
  padding: 1.5rem;
  border: 1px solid var(--border-strong);
  border-radius: 1.5rem;
  background:
    linear-gradient(160deg, rgba(255, 255, 255, 0.88), rgba(251, 240, 224, 0.9)),
    var(--surface-strong);
  box-shadow: var(--shadow-soft);
}

.brand-panel__eyebrow,
.checkpoint__label {
  margin-bottom: 0.65rem;
  color: var(--accent-strong);
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.brand-panel h1 {
  font-family: var(--font-display);
  max-width: 7ch;
  font-size: clamp(2.35rem, 5vw, 3.9rem);
  line-height: 0.92;
  overflow-wrap: anywhere;
}

.brand-panel__copy,
.checkpoint p {
  margin-top: 1rem;
  max-width: 32rem;
  color: var(--ink-muted);
}

.nav-stack {
  display: grid;
  gap: 0.85rem;
}

.nav-stack__item {
  display: grid;
  gap: 0.25rem;
  padding: 1rem 1.1rem;
  border: 1px solid rgba(90, 56, 37, 0.14);
  border-radius: 1.2rem;
  background: rgba(255, 250, 243, 0.72);
  color: var(--ink);
  box-shadow: var(--shadow-soft);
}

.nav-stack__item strong {
  font-size: 1rem;
}

.nav-stack__item span {
  color: var(--ink-muted);
  font-size: 0.92rem;
}

.nav-stack :deep(.router-link-active) {
  border-color: rgba(156, 63, 29, 0.35);
  background: linear-gradient(145deg, rgba(227, 122, 81, 0.18), rgba(255, 246, 235, 0.95));
  transform: translateY(-1px);
}

code {
  padding: 0.15rem 0.35rem;
  border-radius: 0.45rem;
  background: rgba(90, 56, 37, 0.08);
  font-size: 0.95em;
}

.session-email {
  margin-top: 1rem;
  padding: 0.75rem 0.9rem;
  border: 1px solid rgba(156, 63, 29, 0.18);
  border-radius: 0.95rem;
  background: rgba(201, 107, 71, 0.1);
  color: var(--accent-strong);
  font-weight: 700;
}

.session-actions {
  margin-top: 1rem;
}

@media (min-width: 980px) {
  .app-shell {
    grid-template-columns: 300px minmax(0, 1fr);
    align-items: start;
    gap: 2rem;
  }

  .app-shell__rail {
    position: sticky;
    top: 1.5rem;
    align-self: start;
  }
}
</style>
