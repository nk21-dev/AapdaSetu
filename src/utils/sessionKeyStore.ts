const SESSION_KEY_STORAGE = 'lifebridge_session_gemini_key';

let memoryApiKey = '';

/**
 * Reads an optional user-supplied Gemini key from memory or sessionStorage (never localStorage).
 */
export function getSessionGeminiKey(): string {
  if (memoryApiKey) return memoryApiKey;
  if (typeof sessionStorage === 'undefined') return '';
  return sessionStorage.getItem(SESSION_KEY_STORAGE)?.trim() ?? '';
}

/**
 * Stores an optional user-supplied Gemini key in memory and sessionStorage only.
 */
export function setSessionGeminiKey(key: string): void {
  const clean = key.trim();
  memoryApiKey = clean;
  if (typeof sessionStorage === 'undefined') return;
  if (clean) {
    sessionStorage.setItem(SESSION_KEY_STORAGE, clean);
  } else {
    sessionStorage.removeItem(SESSION_KEY_STORAGE);
  }
}

/**
 * Clears any in-memory or sessionStorage Gemini API key.
 */
export function clearSessionGeminiKey(): void {
  memoryApiKey = '';
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem(SESSION_KEY_STORAGE);
  }
}
