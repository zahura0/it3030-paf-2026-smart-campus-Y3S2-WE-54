const STORAGE_KEY = 'campusops.user'

export function getStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function saveUserSession(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
}

export function clearUserSession() {
  localStorage.removeItem(STORAGE_KEY)
}
