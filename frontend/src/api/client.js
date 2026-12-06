const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')
const TOKEN_KEY = 'peopleos_token'

export const SESSION_EXPIRED_MESSAGE = 'Your session expired. Please sign in again.'

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
}

/** Builds request options for a JSON body. */
export const jsonBody = (method, body) => ({ method, body: JSON.stringify(body) })

/** Calls the backend at `/api{path}` with the stored JWT and returns the parsed response. */
export async function request(path, options = {}) {
  const token = tokenStorage.get()
  const response = await fetch(`${API_BASE_URL}/api${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  if (response.status === 401) throw new Error(SESSION_EXPIRED_MESSAGE)
  if (response.status === 403) throw new Error('You do not have permission to do that.')
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const data = await response.json()
      message = data.message || data.error || message
    } catch {
      /* use status fallback */
    }
    throw new Error(message)
  }

  if (response.status === 204) return null
  const text = await response.text()
  if (!text) return null
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}
