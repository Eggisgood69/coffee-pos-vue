import { vi } from 'vitest'

export const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

/** 以 handler(url, options) 取代 fetch，並回傳 mock 供檢查呼叫內容 */
export function stubFetch(handler) {
  const mock = vi.fn(async (url, options) => handler(url, options))
  vi.stubGlobal('fetch', mock)
  return mock
}

export const bodyOf = (call) => JSON.parse(call[1].body)
