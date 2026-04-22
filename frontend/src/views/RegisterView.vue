<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { REGISTER_MUTATION } from '../graphql/auth'
import { startSession } from '../lib/auth'
import { apolloClient } from '../lib/apollo'
import type { AuthPayload } from '../types/auth'

const router = useRouter()

const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const errorMessage = ref('')
const isSubmitting = ref(false)

function toErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message.replace(/^CombinedGraphQLErrors:\s*/, '')
  }

  return 'Something went wrong. Please try again.'
}

async function handleSubmit() {
  errorMessage.value = ''

  if (password.value !== confirmPassword.value) {
    errorMessage.value = 'The password confirmation does not match.'
    return
  }

  isSubmitting.value = true

  try {
    const { data } = await apolloClient.mutate<{ register: AuthPayload }>({
      mutation: REGISTER_MUTATION,
      variables: {
        input: {
          email: email.value,
          password: password.value,
        },
      },
    })

    if (!data?.register) {
      throw new Error('The server did not return a registration payload.')
    }

    await startSession(data.register)
    await router.push('/posts')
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
    <h2 class="page-title">Create an account for the demo.</h2>
    <p class="page-copy">
      Registration is intentionally lean: email, password, immediate sign-in, then the protected
      writing experience.
    </p>

    <form class="stacked-form" @submit.prevent="handleSubmit">
      <label class="field">
        <span>Email</span>
        <input
          v-model.trim="email"
          type="email"
          placeholder="bard@rpg.blog"
          autocomplete="email"
          required
        />
      </label>

      <label class="field">
        <span>Password</span>
        <input
          v-model="password"
          type="password"
          placeholder="Choose a secure password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </label>

      <label class="field">
        <span>Confirm password</span>
        <input
          v-model="confirmPassword"
          type="password"
          placeholder="Repeat your password"
          autocomplete="new-password"
          minlength="8"
          required
        />
      </label>

      <p v-if="errorMessage" class="error-banner">{{ errorMessage }}</p>

      <div class="button-row">
        <button class="primary-button" type="submit" :disabled="isSubmitting">
          {{ isSubmitting ? 'Creating account...' : 'Create account' }}
        </button>
        <RouterLink class="secondary-button" to="/login">Back to login</RouterLink>
      </div>
    </form>

    <div class="inline-note">
      Password reset, profiles, and roles stay out of scope so this assignment can stay focused on
      the required flow.
    </div>
  </section>
</template>
