import { describe, expect, it } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import TransactionsView from '@/views/TransactionsView.vue'
import { json, stubFetch } from './helpers'

const order = (id) => ({ id, createAt: '2026-01-10T15:00:00Z', items: [], totalPrice: id })
const page = (ids, totalElements) => json({ data: ids.map(order), meta: { totalElements } })

async function mountView() {
  const wrapper = mount(TransactionsView, { global: { plugins: [createPinia()] } })
  await flushPromises()
  return wrapper
}

const shownIds = (wrapper) =>
  wrapper.findAll('.font-bold.text-lg').map((node) => node.text().replace('Order #', ''))

describe('TransactionsView', () => {
  it('queries the selected day in local time', async () => {
    const fetch = stubFetch(() => page([1], 1))
    const wrapper = await mountView()
    await wrapper.find('#dateFilter').setValue('2026-01-10')
    await flushPromises()

    const query = new URL(fetch.mock.lastCall[0], 'http://localhost').searchParams
    // 測試時區固定為 America/New_York (UTC-5)
    expect(query.get('from')).toBe('2026-01-10T05:00:00.000Z')
    expect(query.get('to')).toBe('2026-01-11T05:00:00.000Z')
  })

  it('loads more without repeating orders that moved to the next page', async () => {
    stubFetch((url) => (url.includes('page=1') ? page([3, 2], 4) : page([2, 1], 4)))
    const wrapper = await mountView()
    expect(wrapper.text()).toContain('Total Orders: 4')
    await wrapper.findAll('button').at(-1).trigger('click')
    await flushPromises()
    expect(shownIds(wrapper)).toEqual(['3', '2', '1'])
  })

  it('ignores a slow response for a previously selected date', async () => {
    const wrapper = await (stubFetch(() => page([1], 1)), mountView())
    const pending = []
    stubFetch(() => new Promise((resolve) => pending.push(resolve)))
    await wrapper.find('#dateFilter').setValue('2026-01-10')
    await wrapper.find('#dateFilter').setValue('2026-01-11')
    pending[1](page([11], 1))
    await flushPromises()
    pending[0](page([10], 1))
    await flushPromises()
    expect(shownIds(wrapper)).toEqual(['11'])
  })

  it('shows an error instead of an empty list when loading fails', async () => {
    stubFetch(() => Promise.reject(new TypeError('network')))
    const wrapper = await mountView()
    expect(wrapper.find('[role=alert]').text()).toBe('Cannot reach the server.')
    expect(wrapper.text()).not.toContain('No transactions yet.')
  })
})
