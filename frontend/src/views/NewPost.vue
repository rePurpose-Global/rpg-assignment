<template>
  <div class="max-w-2xl mx-auto">
    <div class="card">
      <h3 class="text-xl font-semibold mb-4">Write a new post</h3>
      <form @submit.prevent="create" class="space-y-3">
        <textarea v-model="content" rows="6" class="input" placeholder="What's on your mind?"></textarea>
        <div class="flex items-center gap-3">
          <button class="btn">Publish</button>
          <router-link to="/" class="text-sm text-gray-500">Back to posts</router-link>
        </div>
      </form>
      <div v-if="error" class="mt-3 text-red-500">{{ error }}</div>
    </div>
  </div>
</template>

<script lang="ts">
import { ref } from 'vue';
import { gql } from '@apollo/client/core';
import { apolloClient } from '../apollo';
import { useRouter } from 'vue-router';

const CREATE_POST = gql`
  mutation CreatePost($content: String!) {
    createPost(content: $content) {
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
  setup() {
    const content = ref('');
    const error = ref('');
    const router = useRouter();

    const create = async () => {
      try {
        await apolloClient.mutate({ mutation: CREATE_POST, variables: { content: content.value } });
        content.value = '';
        router.push('/');
      } catch (err: any) {
        error.value = err.message;
      }
    };

    return { content, create, error };
  },
};
</script>