<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <h2 class="text-2xl font-bold">Recent posts</h2>
      <div class="text-sm text-gray-500">Live updates powered by subscriptions</div>
    </div>

    <div class="space-y-4">
      <PostCard v-for="p in posts" :key="p.id" :post="p" />
    </div>

    <div v-if="loading" class="mt-6 text-center text-gray-500">Loading...</div>
    <div v-if="error" class="mt-6 text-red-500">{{ error.message }}</div>
  </div>
</template>

<script lang="ts">
import { gql } from '@apollo/client/core';
import { ref, onMounted, onBeforeUnmount } from 'vue';
import { apolloClient } from '../apollo';
import PostCard from '../components/PostCard.vue';

const POSTS = gql`
  query Posts {
    posts {
      id
      content
      createdAt
      author {
        id
        username
      }
    }
  }
`;

const POST_ADDED = gql`
  subscription PostAdded {
    postAdded {
      id
      content
      createdAt
      author {
        id
        username
      }
    }
  }
`;

export default {
  components: { PostCard },
  setup() {
    const posts = ref([]);
    const loading = ref(true);
    const error = ref(null as any);
    let sub: any;

    const load = async () => {
      try {
        const res: any = await apolloClient.query({ query: POSTS, fetchPolicy: 'network-only' });
        posts.value = res.data.posts;
      } catch (err: any) {
        error.value = err;
      } finally {
        loading.value = false;
      }
    };

    onMounted(async () => {
      await load();
      sub = apolloClient.subscribe({ query: POST_ADDED }).subscribe({
        next(result) {
          const newPost = (result.data as any).postAdded;
          posts.value = [newPost, ...posts.value];
          window.dispatchEvent(new Event('post:added'));
        },
        error(err) {
          console.error('subscription error', err);
        },
      });
    });

    onBeforeUnmount(() => {
      if (sub && sub.unsubscribe) sub.unsubscribe();
    });

    return { posts, loading, error };
  },
};
</script>