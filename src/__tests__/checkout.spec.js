import { beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import CheckoutView from '@/views/CheckoutView.vue'
import { bodyOf, json, stubFetch } from './helpers'

function findButton(wrapper, text) {
  return wrapper.findAll('button').find((button) => button.text().includes(text))
}

async function order(wrapper, category, name) {
  await findButton(wrapper, category).trigger('click')
  await findButton(wrapper, name).trigger('click')
  await findButton(wrapper, 'Add to Order').trigger('click')
}

async function complete(wrapper) {
  await findButton(wrapper, 'Complete Order').trigger('click')
  await flushPromises()
}

describe('CheckoutView', () => {
  let wrapper

  beforeEach(() => {
    vi.stubGlobal('alert', vi.fn())
    wrapper = mount(CheckoutView, { global: { plugins: [createPinia()] } })
  })

  it('sends the order to the back end and clears it', async () => {
    const fetch = stubFetch(() => json({ data: { id: 1 } }, 201))
    await order(wrapper, 'coffee', 'Latte')
    await order(wrapper, 'food', 'Blueberry Bagel')
    await complete(wrapper)

    expect(fetch).toHaveBeenCalledTimes(1)
    expect(bodyOf(fetch.mock.calls[0])).toEqual({
      requestId: expect.any(String),
      expectedTotal: 220,
      items: [
        {
          productCode: 'latte',
          size: '中',
          temperature: '冰',
          sugarLevel: '無糖',
          iceLevel: '微冰'
        },
        { productCode: 'blueberry_bagel', temperature: '加熱' }
      ]
    })
    expect(wrapper.findAll('li')).toHaveLength(0)
    expect(alert).toHaveBeenCalledWith('Order completed!')
  })

  it('keeps the order and shows the reason when the back end refuses it', async () => {
    stubFetch(() => json({ message: 'Not enough Milk for this order.' }, 409))
    await order(wrapper, 'coffee', 'Latte')
    await complete(wrapper)

    expect(wrapper.findAll('li')).toHaveLength(1)
    expect(alert).toHaveBeenCalledWith('Not enough Milk for this order.')
  })

  it('reuses the request id on retry, but not after the order changes', async () => {
    const fetch = stubFetch(() => Promise.reject(new TypeError('network')))
    await order(wrapper, 'coffee', 'Latte')
    await complete(wrapper)
    await complete(wrapper)
    await order(wrapper, 'coffee', 'Latte')
    await complete(wrapper)

    const [first, retry, changed] = fetch.mock.calls.map((call) => bodyOf(call).requestId)
    expect(retry).toBe(first)
    expect(changed).not.toBe(first)
  })

  it('cannot be submitted twice while waiting', async () => {
    const fetch = stubFetch(() => new Promise(() => {}))
    await order(wrapper, 'coffee', 'Latte')
    await complete(wrapper)
    await complete(wrapper)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('omits options that food items do not have', async () => {
    await order(wrapper, 'food', 'Blueberry Bagel')
    expect(wrapper.find('li').text()).toContain('(加熱)')
  })
})
