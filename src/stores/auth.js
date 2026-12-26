import { defineStore } from 'pinia'
import { ApiError, request } from '@/api/client'

const STORAGE_KEY = 'pos-authorization'

function basicAuthorization(username, password) {
  // btoa 只接受 Latin-1，先轉成 UTF-8 位元組才能支援其他字元
  const bytes = new TextEncoder().encode(`${username}:${password}`)
  return `Basic ${btoa(String.fromCharCode(...bytes))}`
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    // sessionStorage：重新整理後仍保持登入，關閉分頁就清除
    authorization: sessionStorage.getItem(STORAGE_KEY)
  }),
  getters: {
    isLoggedIn: (state) => Boolean(state.authorization)
  },
  actions: {
    async login(username, password) {
      const authorization = basicAuthorization(username, password)
      await request('/api/v1/goods?size=1', { authorization })
      this.authorization = authorization
      sessionStorage.setItem(STORAGE_KEY, authorization)
    },
    logout() {
      this.authorization = null
      sessionStorage.removeItem(STORAGE_KEY)
    },
    /** 帶登入資訊呼叫 API；帳密失效時登出，由 App.vue 導回登入頁 */
    async request(path, options) {
      try {
        return await request(path, { ...options, authorization: this.authorization })
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          this.logout()
        }
        throw error
      }
    }
  }
})
