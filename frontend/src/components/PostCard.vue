<template>
  <div class="card">
    <div class="flex items-start gap-4">
      <div class="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-semibold text-lg">
        {{ authorInitial }}
      </div>
      <div class="flex-1">
        <div class="flex items-center justify-between">
          <div>
            <div class="font-semibold">{{ post.author.username }}</div>
            <div class="text-sm text-muted-600 text-gray-500">{{ formattedDate }}</div>
          </div>
        </div>
        <p class="mt-3 text-gray-800 whitespace-pre-wrap">{{ post.content }}</p>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { computed } from 'vue';
export default {
  props: {
    post: { type: Object, required: true },
  },
  setup(props: any) {
    const authorInitial = computed(() => (props.post.author?.username || 'U')[0].toUpperCase());
    const formattedDate = computed(() => new Date(props.post.createdAt).toLocaleString());
    return { authorInitial, formattedDate };
  },
};
</script>