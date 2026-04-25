export const API_BASE_URL = 'http://localhost:8080'

export function apiUrl(path) {
  return `${API_BASE_URL}${path}`
}

export async function apiFetch(path, options = {}, token) {
  const isFormData = options?.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers || {}),
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  })

  return response
}
