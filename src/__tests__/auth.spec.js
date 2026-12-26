import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { useInventoryStore } from '@/stores/inventory'
import { json, stubFetch } from './helpers'

const decodeBasic = (header) =>
  new TextDecoder().decode(Uint8Array.from(atob(header.slice(6)), (c) => c.charCodeAt(0)))

describe('auth store', () => {
  beforeEach(() => {
    sessionStorage.clear()
    setActivePinia(createPinia())
  })

  it('stays logged in after a reload and sends the credentials', async () => {
    const fetch = stubFetch(() => json({ data: [], meta: { totalPages: 1 } }))
    await useAuthStore().login('pos', '密碼')

    setActivePinia(createPinia())
    expect(useAuthStore().isLoggedIn).toBe(true)
    await useInventoryStore().fetchIngredients()
    const { headers, credentials } = fetch.mock.lastCall[1]
    expect(decodeBasic(headers.Authorization)).toBe('pos:密碼')
    expect(credentials).toBe('omit')
  })

  it('does not log in with a wrong password', async () => {
    stubFetch(() => json({ message: 'Unauthorized' }, 401))
    await expect(useAuthStore().login('pos', 'x')).rejects.toMatchObject({ status: 401 })
    expect(useAuthStore().isLoggedIn).toBe(false)
  })

  it('does not log in when something other than the API answers', async () => {
    stubFetch(() => new Response('<!DOCTYPE html>'))
    await expect(useAuthStore().login('pos', 'x')).rejects.toMatchObject({ status: 0 })
    expect(useAuthStore().isLoggedIn).toBe(false)
  })

  it('logs out when the password stops working', async () => {
    stubFetch(() => json({ data: [] }))
    await useAuthStore().login('pos', 'x')
    stubFetch(() => json({ message: 'Unauthorized' }, 401))
    await expect(useInventoryStore().fetchIngredients()).rejects.toMatchObject({ status: 401 })
    expect(useAuthStore().isLoggedIn).toBe(false)
    expect(sessionStorage).toHaveLength(0)
  })
})
