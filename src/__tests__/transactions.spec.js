import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import TransactionsView from '@/views/TransactionsView.vue'
import { useTransactionsStore } from '@/stores/transactions'

describe('TransactionsView', () => {
  let pinia

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
  })

  it('filters by local date and lists the newest first', async () => {
    const store = useTransactionsStore()
    store.addTransaction({ id: 1, date: '2026-01-10T15:00:00Z', items: [], total: 1 })
    store.addTransaction({ id: 2, date: '2026-01-10T18:00:00Z', items: [], total: 2 })
    store.addTransaction({ id: 3, date: '2026-01-09T18:00:00Z', items: [], total: 3 })

    const wrapper = mount(TransactionsView, { global: { plugins: [pinia] } })
    await wrapper.find('#dateFilter').setValue('2026-01-10')

    const orders = wrapper.findAll('.font-bold.text-lg').map((node) => node.text())
    expect(orders).toEqual(['Order #2', 'Order #1'])
  })
})
