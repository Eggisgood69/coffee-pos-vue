import { defineStore } from 'pinia'
import { useAuthStore } from './auth'

const PAGE_SIZE = 20

/** 'YYYY-MM-DD' 的本地日期轉成 [當天 0 點, 隔天 0 點) */
function dayRange(date) {
  // 只有日期時會被當成 UTC 解析，加上時間才會用本地時區
  const from = new Date(`${date}T00:00:00`)
  const to = new Date(from)
  to.setDate(to.getDate() + 1)
  return { from: from.toISOString(), to: to.toISOString() }
}

export const useTransactionsStore = defineStore('transactions', {
  state: () => ({
    transactions: [],
    total: 0,
    requestSeq: 0
  }),
  actions: {
    clear() {
      this.transactions = []
      this.total = 0
    },
    /** 由新到舊載入交易；第 1 頁會取代現有清單，之後的頁數接在後面 */
    async fetchTransactions({ date = '', page = 1 } = {}) {
      const seq = ++this.requestSeq
      const query = new URLSearchParams({ page, size: PAGE_SIZE, ...(date && dayRange(date)) })
      const { data, meta } = await useAuthStore().request(`/api/v1/orders?${query}`)
      // 快速切換日期時，忽略較早送出、較晚回來的結果
      if (seq !== this.requestSeq) return
      const loaded = page === 1 ? [] : this.transactions
      const loadedIds = new Set(loaded.map((order) => order.id))
      // 載入期間若有新訂單，分頁會往後移，同一筆可能重複出現
      this.transactions = [...loaded, ...data.filter((order) => !loadedIds.has(order.id))]
      this.total = meta.totalElements
    },
    async createOrder(order) {
      const { data } = await useAuthStore().request('/api/v1/orders', {
        method: 'POST',
        body: order
      })
      return data
    }
  }
})
