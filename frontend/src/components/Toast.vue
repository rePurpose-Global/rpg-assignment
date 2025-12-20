<template>
  <div class="fixed right-4 bottom-4 z-50 space-y-2">
    <transition-group name="toast" tag="div">
      <div v-for="t in toasts" :key="t.id" class="bg-white shadow-md rounded-md p-3 flex items-center gap-3 border-l-4" :class="t.typeClass">
        <div class="text-sm">{{ t.message }}</div>
        <button class="ml-auto text-xs text-gray-400" @click="remove(t.id)">Dismiss</button>
      </div>
    </transition-group>
  </div>
</template>

<script lang="ts">
import { reactive } from 'vue';
let idSeq = 1;
export default {
  setup() {
    const toasts = reactive([] as any[]);
    const show = (message: string, opts: { type?: string } = {}) => {
      const id = idSeq++;
      const typeClass = opts.type === 'error' ? 'border-red-500' : 'border-blue-500';
      toasts.push({ id, message, typeClass });
      setTimeout(() => remove(id), 5000);
    };
    const remove = (id: number) => {
      const idx = toasts.findIndex((t: any) => t.id === id);
      if (idx >= 0) toasts.splice(idx, 1);
    };
    // register global
    (window as any).$toast = { show };
    return { toasts, show, remove };
  },
};
</script>