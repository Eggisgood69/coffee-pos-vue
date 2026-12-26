// 沒設定時走同源的 /api（開發時由 Vite proxy 轉給後端）
const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')
const TIMEOUT_MS = 15000

export class ApiError extends Error {
  /** status 為 0 代表沒有收到後端的回應，無法得知請求是否已被處理 */
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

export async function request(path, { method = 'GET', body, authorization } = {}) {
  const headers = {}
  if (authorization) headers.Authorization = authorization
  if (body) headers['Content-Type'] = 'application/json'

  let response
  let payload
  try {
    response = await fetch(BASE_URL + path, {
      method,
      headers,
      body: body && JSON.stringify(body),
      // 避免 401 時瀏覽器跳出內建的帳密視窗
      credentials: 'omit',
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
    payload = await response.json()
  } catch {
    if (response && !response.ok) {
      throw new ApiError(response.status, `Server error (${response.status}).`)
    }
    throw new ApiError(0, 'Cannot reach the server.')
  }
  if (!response.ok) {
    throw new ApiError(response.status, payload.message ?? `Server error (${response.status}).`)
  }
  return payload
}
