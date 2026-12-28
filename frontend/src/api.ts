const BASE = 'http://localhost:5000'
export type User = { id: string; name: string; email: string; role: string }

export async function api(path: string, method = 'GET', body?: object, token?: string) {
  let res: Response
  try {
    res = await fetch(BASE + path, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined })
  } catch { throw new Error('Cannot reach the server. Check that the backend is running.') }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('session-expired'))
    throw new Error(data.message || 'Something went wrong. Try again.')
  }
  return data
}
