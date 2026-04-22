<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  CREATE_POST_MUTATION,
  POST_PUBLISHED_SUBSCRIPTION,
  POSTS_QUERY,
} from '../graphql/posts'
import { authState, signOut } from '../lib/auth'
import { apolloClient } from '../lib/apollo'
import type { BlogPost } from '../types/posts'

const router = useRouter()

const MAX_POST_LENGTH = 2000

const viewer = computed(() => authState.viewer)
const joinedOn = computed(() => {
  if (!viewer.value) {
    return 'Unknown'
  }

  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(new Date(viewer.value.createdAt))
})

const posts = ref<BlogPost[]>([])
const composerBody = ref('')
const isLoadingPosts = ref(true)
const isSubmitting = ref(false)
const loadError = ref('')
const submitError = ref('')
const liveNotice = ref('')
const liveError = ref('')

const trimmedComposerBody = computed(() => composerBody.value.trim())
const characterCount = computed(() => composerBody.value.length)
const isOverLimit = computed(() => characterCount.value > MAX_POST_LENGTH)
const canSubmit = computed(
  () => !isSubmitting.value && !isOverLimit.value && trimmedComposerBody.value.length > 0,
)

let liveNoticeTimer: number | null = null
let postPublishedSubscription: { unsubscribe: () => void } | null = null

function formatPostDate(value: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function sanitizeErrorMessage(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback
  }

  return error.message.replace(/^CombinedGraphQLErrors:\s*/, '').replace(/^CombinedProtocolErrors:\s*/, '')
}

function mergePostIntoFeed(post: BlogPost) {
  posts.value = [post, ...posts.value.filter((entry) => entry.id !== post.id)].sort(
    (left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
  )
}

function clearLiveNoticeTimer() {
  if (liveNoticeTimer === null) {
    return
  }

  window.clearTimeout(liveNoticeTimer)
  liveNoticeTimer = null
}

function showLiveNotice(message: string) {
  clearLiveNoticeTimer()
  liveNotice.value = message
  liveNoticeTimer = window.setTimeout(() => {
    liveNotice.value = ''
    liveNoticeTimer = null
  }, 5000)
}

async function loadPosts() {
  isLoadingPosts.value = true
  loadError.value = ''

  try {
    const { data } = await apolloClient.query<{ posts: BlogPost[] }>({
      query: POSTS_QUERY,
      fetchPolicy: 'network-only',
    })

    posts.value = data?.posts ?? []
  } catch (error) {
    loadError.value = sanitizeErrorMessage(error, 'Unable to load posts.')
  } finally {
    isLoadingPosts.value = false
  }
}

function startRealtimeUpdates() {
  liveError.value = ''

  if (postPublishedSubscription) {
    return
  }

  postPublishedSubscription = apolloClient
    .subscribe<{ postPublished: BlogPost }>({
      query: POST_PUBLISHED_SUBSCRIPTION,
    })
    .subscribe({
      next: ({ data }) => {
        const publishedPost = data?.postPublished

        if (!publishedPost || publishedPost.author.id === viewer.value?.id) {
          return
        }

        mergePostIntoFeed(publishedPost)
        showLiveNotice(`${publishedPost.author.email} published a new post.`)
      },
      error: (error) => {
        liveError.value = sanitizeErrorMessage(
          error,
          'Live updates are temporarily unavailable. Refresh the page to reconnect.',
        )
      },
    })
}

function stopRealtimeUpdates() {
  postPublishedSubscription?.unsubscribe()
  postPublishedSubscription = null
  clearLiveNoticeTimer()
  liveNotice.value = ''
  liveError.value = ''
}

async function handleSubmit() {
  submitError.value = ''

  if (!trimmedComposerBody.value) {
    submitError.value = 'Post body cannot be empty.'
    return
  }

  if (isOverLimit.value) {
    submitError.value = `Post body must be ${MAX_POST_LENGTH} characters or fewer.`
    return
  }

  isSubmitting.value = true

  try {
    const { data } = await apolloClient.mutate<{ createPost: BlogPost }>({
      mutation: CREATE_POST_MUTATION,
      variables: {
        input: {
          body: composerBody.value,
        },
      },
    })

    if (!data?.createPost) {
      throw new Error('The server did not return the new post.')
    }

    mergePostIntoFeed(data.createPost)
    composerBody.value = ''
  } catch (error) {
    submitError.value = sanitizeErrorMessage(error, 'Unable to publish the post.')
  } finally {
    isSubmitting.value = false
  }
}

async function handleSignOut() {
  stopRealtimeUpdates()
  await signOut()
  await router.push('/login')
}

async function initializeWorkspace() {
  await loadPosts()
  startRealtimeUpdates()
}

onMounted(() => {
  void initializeWorkspace()
})

onBeforeUnmount(() => {
  stopRealtimeUpdates()
})
</script>

<template>
  <section class="page-card">
    <p class="eyebrow">Posts</p>
    <h2 class="page-title">Share a plain-text update with the team.</h2>
    <p class="page-copy">
      The authenticated workspace now publishes in real time, so teammate activity lands in the
      feed without a page refresh.
    </p>

    <div class="meta-grid">
      <div class="meta-item">
        <span>Signed in as</span>
        <strong>{{ viewer?.email ?? 'Unavailable' }}</strong>
      </div>
      <div class="meta-item">
        <span>Account created</span>
        <strong>{{ joinedOn }}</strong>
      </div>
      <div class="meta-item">
        <span>Visible posts</span>
        <strong>{{ posts.length }}</strong>
      </div>
    </div>

    <div v-if="liveNotice || liveError" class="notice-stack">
      <p v-if="liveNotice" class="inline-note">{{ liveNotice }}</p>
      <p v-if="liveError" class="error-banner">{{ liveError }}</p>
    </div>

    <div class="split-panel">
      <div class="mini-card">
        <h3>Compose a post</h3>
        <form class="stacked-form" @submit.prevent="handleSubmit">
          <label class="field">
            <span>Write a post</span>
            <textarea
              v-model="composerBody"
              placeholder="Share a plain-text update with everyone on the platform..."
            />
          </label>

          <div class="composer-meta">
            <span class="helper-copy">Plain text only for this assignment.</span>
            <span :class="{ 'error-banner': isOverLimit }">{{ characterCount }}/{{ MAX_POST_LENGTH }}</span>
          </div>

          <p v-if="submitError" class="error-banner">{{ submitError }}</p>

          <div class="button-row">
            <button class="primary-button" type="submit" :disabled="!canSubmit">
              {{ isSubmitting ? 'Publishing...' : 'Publish post' }}
            </button>
            <button class="secondary-button" type="button" @click="handleSignOut">Sign out</button>
          </div>
        </form>
      </div>

      <div class="mini-card">
        <h3>Recent feed</h3>
        <p>
          Every authenticated user sees the same shared feed, and new teammate posts appear here
          automatically while you stay on the page.
        </p>

        <p v-if="isLoadingPosts" class="support-copy">Loading posts...</p>
        <p v-else-if="loadError" class="error-banner">{{ loadError }}</p>
        <p v-else-if="posts.length === 0" class="support-copy">
          No posts yet. Publish the first update to seed the feed.
        </p>
        <div v-else class="feed-list">
          <article v-for="post in posts" :key="post.id" class="feed-item">
            <div class="feed-item__header">
              <span class="feed-item__author">{{ post.author.email }}</span>
              <span class="feed-item__date">{{ formatPostDate(post.createdAt) }}</span>
            </div>
            <p class="feed-item__body">{{ post.body }}</p>
          </article>
        </div>
      </div>
    </div>
  </section>
</template>
