import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

export const useInventoryStore = defineStore('inventory', {
  state: () => ({
    ingredients: []
  }),
  actions: {
    async fetchIngredients() {
      const auth = useAuthStore()
      const ingredients = []
      let page = 1
      let totalPages
      do {
        const { data, meta } = await auth.request(`/api/v1/goods?size=100&page=${page}`)
        ingredients.push(...data)
        totalPages = meta.totalPages
      } while (page++ < totalPages)
      this.ingredients = ingredients
    },
    async restock(id, amount) {
      const { data } = await useAuthStore().request(`/api/v1/goods/${id}/restock`, {
        method: 'POST',
        body: { amount }
      })
      this.ingredients = this.ingredients.map((item) => (item.id === id ? data : item))
    }
  }
})
