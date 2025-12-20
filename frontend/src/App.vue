<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import HelloWorld from './components/HelloWorld.vue'
import { ref } from 'vue';
import { useRouter } from 'vue-router';
</script>

<template>
  <div>
    <header class="bg-white shadow-sm">
      <div class="max-w-4xl mx-auto px-4 py-4 flex items-center gap-4">
        <router-link to="/" class="text-xl font-semibold text-primary">RPG Blog</router-link>
        <nav class="flex items-center gap-3 ml-6">
          <router-link to="/" class="text-sm text-gray-600 hover:text-primary">Home</router-link>
          <router-link to="/new" class="text-sm text-gray-600 hover:text-primary">New Post</router-link>
        </nav>

        <div class="ml-auto flex items-center gap-3">
          <div v-if="token">
            <button @click="logout" class="btn bg-red-500 hover:bg-red-600">Logout</button>
          </div>
          <div v-else class="flex items-center gap-2">
            <router-link to="/login" class="text-sm text-gray-600 hover:text-primary">Login</router-link>
            <router-link to="/register" class="text-sm text-white btn bg-primary">Register</router-link>
          </div>

          <div class="ml-4 relative">
            <button class="p-2 rounded-full bg-gray-100">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118.5 14.5V11a6.002 6.002 0 00-4-5.659V4a2 2 0 10-4 0v1.341C7.67 7.165 6 9.388 6 12v2.5c0 .578-.214 1.133-.595 1.594L4 17h5m6 0v1a3 3 0 11-6 0v-1h6z" />
              </svg>
            </button>
            <span v-if="notifications" class="absolute -top-1 -right-1 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-500 rounded-full">
              {{ notifications }}
            </span>
          </div>
        </div>
      </div>
    </header>

    <main class="max-w-4xl mx-auto mt-6 px-4">
      <router-view />
    </main>

    <Toast ref="toast" />
  </div>
</template>

<script lang="ts">
import { ref } from 'vue';
import Toast from './components/Toast.vue';

export default {
  components: { Toast },
  setup() {
    const token = ref(localStorage.getItem('token'));
    const notifications = ref(0);
    window.addEventListener('post:added', () => {
      notifications.value += 1;
      const t: any = (window as any).$toast;
      t?.show('New post added', { type: 'info' });
    });

    const logout = () => {
      localStorage.removeItem('token');
      token.value = null;
      window.location.href = '/';
    };

    return { token, logout, notifications };
  },
};
</script>

<style scoped>
header {
  line-height: 1.5;
  max-height: 100vh;
}

.logo {
  display: block;
  margin: 0 auto 2rem;
}

nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

nav a.router-link-exact-active {
  color: var(--color-text);
}

nav a.router-link-exact-active:hover {
  background-color: transparent;
}

nav a {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

nav a:first-of-type {
  border: 0;
}

@media (min-width: 1024px) {
  header {
    display: flex;
    place-items: center;
    padding-right: calc(var(--section-gap) / 2);
  }

  .logo {
    margin: 0 2rem 0 0;
  }

  header .wrapper {
    display: flex;
    place-items: flex-start;
    flex-wrap: wrap;
  }

  nav {
    text-align: left;
    margin-left: -1rem;
    font-size: 1rem;

    padding: 1rem 0;
    margin-top: 1rem;
  }
}
</style>
