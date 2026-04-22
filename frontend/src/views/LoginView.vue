<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { LOGIN_MUTATION } from '../graphql/auth'
import { startSession } from '../lib/auth'
import { apolloClient } from '../lib/apollo'
import type { AuthPayload } from '../types/auth'

const route = useRoute()
const router = useRouter()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)

function getRedirectTarget() {
  const redirect = route.query.redirect

  return typeof redirect === 'string' && redirect.length > 0 ? redirect : '/posts'
}

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message.replace(/^CombinedGraphQLErrors:\s*/, '')
  }

  return 'Something went wrong. Please try again.'
}

async function handleSubmit() {
  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const { data } = await apolloClient.mutate<{ login: AuthPayload }>({
      mutation: LOGIN_MUTATION,
      variables: {
        input: {
          email: email.value,
          password: password.value,
        },
      },
    })

    if (!data?.login) {
      throw new Error('The server did not return a login payload.')
    }

    await startSession(data.login)
    await router.push(getRedirectTarget())
  } catch (error) {
    errorMessage.value = toErrorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <section class="page-card">
    <p class="eyebrow">Authentication</p>
    <h2 class="page-title">Log in to the publishing desk.</h2>
    <p class="page-copy">
      Sign in with your email and password to unlock the protected posts workspace.
    </p>

    <form class="stacked-form" @submit.prevent="handleSubmit">
      <label class="field">
        <span>Email</span>
        <input
          v-model.trim="email"
          type="email"
          placeholder="mage@rpg.blog"
          autocomplete="email"
          required
        />
      </label>

      <label class="field">
        <span>Password</span>
        <input
          v-model="password"
          type="password"
          placeholder="Enter your password"
          autocomplete="current-password"
          required
        />
      </label>

      <p v-if="errorMessage" class="error-banner">{{ errorMessage }}</p>

      <div class="button-row">
        <button class="primary-button" type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Signing in...' : 'Log in' }}
        </button>
        <RouterLink class="secondary-button" to="/register">Create account</RouterLink>
      </div>
    </form>

    <p class="support-copy">
      New here? Registration is available immediately, then the router will send you straight into
      the posts workspace.
    </p>
  </section>
</template>
