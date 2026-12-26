<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

const username = ref('pos')
const password = ref('')
const error = ref('')
const submitting = ref(false)

async function login() {
  submitting.value = true
  error.value = ''
  try {
    await auth.login(username.value, password.value)
    await router.replace(route.query.redirect ?? '/')
  } catch (e) {
    error.value = e.status === 401 ? 'Wrong username or password.' : e.message
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="max-w-sm mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold mb-6">Log in</h1>
    <form @submit.prevent="login" class="space-y-4">
      <div>
        <label for="username" class="block mb-2">Username:</label>
        <input
          v-model="username"
          id="username"
          autocomplete="username"
          required
          class="w-full p-2 border rounded"
        />
      </div>
      <div>
        <label for="password" class="block mb-2">Password:</label>
        <input
          v-model="password"
          id="password"
          type="password"
          autocomplete="current-password"
          required
          class="w-full p-2 border rounded"
        />
      </div>
      <p v-if="error" role="alert" class="text-red-600">{{ error }}</p>
      <button
        type="submit"
        :disabled="submitting"
        class="bg-blue-500 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded"
      >
        Log in
      </button>
    </form>
  </div>
</template>
