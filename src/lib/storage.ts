/**
 * Storage wrapper with comprehensive exception handling.
 * All failures are silent (with console.warn) to avoid breaking UX.
 */

const STORAGE_KEY = 'thriftly_init_data'

/**
 * Saves initData to localStorage.
 * Silently fails on QuotaExceededError, SecurityError, DOMException.
 */
export function saveInitData(data: string): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    localStorage.setItem(STORAGE_KEY, data)
  } catch (error) {
    // Known error types that should not propagate to the user
    if (
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' ||
        error.name === 'SecurityError' ||
        error.name === 'AbortError')
    ) {
      console.warn('[storage] Failed to save initData:', error.message)
      return
    }
    console.warn('[storage] Failed to save initData:', error)
  }
}

/**
 * Loads initData from localStorage.
 * Returns null on any error (including missing key).
 */
export function loadInitData(): string | null {
  if (typeof window === 'undefined') {
    return null
  }
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return typeof value === 'string' ? value : null
  } catch (error) {
    if (
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' ||
        error.name === 'SecurityError' ||
        error.name === 'AbortError')
    ) {
      console.warn('[storage] Failed to load initData:', error.message)
      return null
    }
    console.warn('[storage] Failed to load initData:', error)
    return null
  }
}

/**
 * Removes initData from localStorage.
 * Silently fails on any storage error.
 */
export function clearInitData(): void {
  if (typeof window === 'undefined') {
    return
  }
  try {
    localStorage.removeItem(STORAGE_KEY)
  } catch (error) {
    if (
      error instanceof DOMException &&
      (error.name === 'QuotaExceededError' ||
        error.name === 'SecurityError' ||
        error.name === 'AbortError')
    ) {
      console.warn('[storage] Failed to clear initData:', error.message)
      return
    }
    console.warn('[storage] Failed to clear initData:', error)
  }
}
