/**
 * Separates what the person does from background refreshing, so polling can
 * not keep an idle session alive. The server extends the session for writes
 * and for reads sent while the person recently used the keyboard or pointer.
 */
export const ACTIVITY_HEADER = 'X-SprintFlow-Activity';
const RECENT_MS = 60_000;

let lastInteraction = Number.NEGATIVE_INFINITY;
let lastCountedRequest = Date.now();
const expiredListeners = new Set<(message: string) => void>();

export function noteInteraction(at = Date.now()) {
  lastInteraction = at;
}

export function recentlyActive(now = Date.now()) {
  return now - lastInteraction < RECENT_MS;
}

/** When the server last counted a request as activity, from this tab. */
export function lastActivityRequest() {
  return lastCountedRequest;
}

export function noteActivityRequest(at = Date.now()) {
  lastCountedRequest = at;
}

/** Records keyboard, pointer and touch use until the returned cleanup runs. */
export function watchInteraction(target: Window = window) {
  const note = () => noteInteraction();
  const events = ['pointerdown', 'keydown', 'wheel', 'touchstart'] as const;
  for (const event of events)
    target.addEventListener(event, note, { capture: true, passive: true });
  return () => {
    for (const event of events)
      target.removeEventListener(event, note, { capture: true });
  };
}

/** Runs when any request learns that the session ended for inactivity. */
export function onSessionExpired(listener: (message: string) => void) {
  expiredListeners.add(listener);
  return () => {
    expiredListeners.delete(listener);
  };
}

export function sessionExpired(message: string) {
  for (const listener of [...expiredListeners]) listener(message);
}
