<script setup>
import { watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth'
import NavBar from './views/NavBar.vue'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()

// 手動登出或帳密失效（API 回 401）時都回到登入頁
watch(
  () => auth.isLoggedIn,
  (isLoggedIn) => {
    if (!isLoggedIn) router.push({ name: 'Login', query: { redirect: route.fullPath } })
  }
)
</script>

<template>
  <div class="min-h-screen bg-gray-200">
    <!-- Navigation Bar優化 -->
    <NavBar />
    <main>
      <div class="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <RouterView></RouterView>
      </div>
    </main>
  </div>
</template>
