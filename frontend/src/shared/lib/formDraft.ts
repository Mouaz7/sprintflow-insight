/**
 * Unsaved form input kept in this tab's sessionStorage, so a draft survives a
 * session that ends for inactivity, a reload and signing in again (WCAG 2.2.1).
 * The data never leaves the tab and is gone when the tab closes.
 */
const PREFIX = 'sprintflow-draft-v1:';

function storage(): Storage | undefined {
  try {
    return window.sessionStorage;
  } catch {
    return undefined;
  }
}

export function loadFormDraft<T extends object>(key: string): T | undefined {
  const raw = storage()?.getItem(PREFIX + key);
  if (!raw) return undefined;
  try {
    const value: unknown = JSON.parse(raw);
    return value !== null && typeof value === 'object'
      ? (value as T)
      : undefined;
  } catch {
    return undefined;
  }
}

export function saveFormDraft(key: string, value: object) {
  try {
    storage()?.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    // A full or blocked storage only loses the safety copy, never the form.
  }
}

export function discardFormDraft(key: string) {
  storage()?.removeItem(PREFIX + key);
}
