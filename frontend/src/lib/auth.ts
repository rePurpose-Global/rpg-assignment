import { reactive } from 'vue'
import { ME_QUERY } from '../graphql/auth'
import type { AuthPayload, AuthUser } from '../types/auth'
import { apolloClient } from './apollo'
import { clearStoredToken, getStoredToken, setStoredToken } from './auth-storage'

type AuthStatus = 'checking' | 'authenticated' | 'anonymous'

interface AuthState {
  status: AuthStatus
  viewer: AuthUser | null
}

export const authState = reactive<AuthState>({
  status: 'checking',
  viewer: null,
})

let initializationPromise: Promise<void> | null = null

export async function initializeAuth() {
  if (authState.status !== 'checking' && !initializationPromise) {
    return
  }

  if (initializationPromise) {
    return initializationPromise
  }

  initializationPromise = (async () => {
    const token = getStoredToken()

    if (!token) {
      authState.status = 'anonymous'
      return
    }

    try {
      const { data } = await apolloClient.query<{ me: AuthUser }>({
        query: ME_QUERY,
        fetchPolicy: 'network-only',
      })

      if (!data?.me) {
        throw new Error('The current session could not be restored.')
      }

      authState.viewer = data.me
      authState.status = 'authenticated'
    } catch {
      clearStoredToken()
      authState.viewer = null
      authState.status = 'anonymous'
    }
  })()

  try {
    await initializationPromise
  } finally {
    initializationPromise = null
  }
}

export async function startSession(payload: AuthPayload) {
  setStoredToken(payload.token)
  authState.viewer = payload.user
  authState.status = 'authenticated'
  await apolloClient.clearStore()
}

export async function signOut() {
  clearStoredToken()
  authState.viewer = null
  authState.status = 'anonymous'
  await apolloClient.clearStore()
}
