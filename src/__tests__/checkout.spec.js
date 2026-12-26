import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import CheckoutView from '@/views/CheckoutView.vue'
import { useInventoryStore } from '@/stores/inventory'
import { useTransactionsStore } from '@/stores/transactions'

function clickButton(wrapper, text) {
  return wrapper
    .findAll('button')
    .find((button) => button.text().includes(text))
    .trigger('click')
}

async function order(wrapper, category, name) {
  await clickButton(wrapper, category)
  await clickButton(wrapper, name)
  await clickButton(wrapper, 'Add to Order')
}

describe('CheckoutView', () => {
  let pinia
  let inventory
  let transactions
  let wrapper

  beforeEach(() => {
    pinia = createPinia()
    setActivePinia(pinia)
    inventory = useInventoryStore()
    transactions = useTransactionsStore()
    vi.stubGlobal('alert', vi.fn())
    wrapper = mount(CheckoutView, { global: { plugins: [pinia] } })
  })

  it('rejects an order whose combined items exceed stock', async () => {
    inventory.ingredients.milk.amount = 300 // 一杯拿鐵 200，兩杯不足
    await order(wrapper, 'coffee', 'Latte')
    await order(wrapper, 'coffee', 'Latte')
    await clickButton(wrapper, 'Complete Order')

    expect(inventory.ingredients.milk.amount).toBe(300)
    expect(transactions.transactions).toHaveLength(0)
    expect(alert).toHaveBeenCalledWith(expect.stringContaining('Milk'))
  })

  it('consumes stock and records the order when stock is sufficient', async () => {
    await order(wrapper, 'coffee', 'Latte')
    await order(wrapper, 'coffee', 'Latte')
    await clickButton(wrapper, 'Complete Order')

    expect(inventory.ingredients.milk.amount).toBe(9600)
    expect(inventory.ingredients.coffee.amount).toBe(4920)
    expect(transactions.transactions).toHaveLength(1)
    expect(transactions.transactions[0].total).toBe(280)
  })

  it('omits options that food items do not have', async () => {
    await order(wrapper, 'food', 'Blueberry Bagel')
    expect(wrapper.find('li').text()).toContain('(加熱)')
  })
})
