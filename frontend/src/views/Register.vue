<template>
  <div class="max-w-md mx-auto">
    <div class="card">
      <h3 class="text-xl font-semibold mb-4">Create your account</h3>
      <form @submit.prevent="doRegister" class="space-y-3">
        <input v-model="username" class="input" placeholder="Username" />
        <input v-model="password" type="password" class="input" placeholder="Password" />
        <div class="flex items-center gap-3">
          <button class="btn">Register</button>
          <router-link to="/login" class="text-sm text-gray-500">Have an account? Login</router-link>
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

const REGISTER = gql`
  mutation Register($input: RegisterInput!) {
    register(input: $input)
  }
`;

export default {
  setup() {
    const username = ref('');
    const password = ref('');
    const error = ref('');
    const router = useRouter();

    const doRegister = async () => {
      try {
        const res: any = await apolloClient.mutate({
          mutation: REGISTER,
          variables: { input: { username: username.value, password: password.value } },
        });
        const token = res.data.register;
        localStorage.setItem('token', token);
        router.push('/');
        window.location.reload();
      } catch (err: any) {
        error.value = err.message;
      }
    };

    return { username, password, doRegister, error };
  },
};
</script>