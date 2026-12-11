import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { server } from '../test/server';
import {
  ACTIVITY_HEADER,
  lastActivityRequest,
  noteInteraction,
  onSessionExpired,
  recentlyActive,
  watchInteraction,
} from './activity';
import { api, ApiError, isSessionExpired } from './client';

describe('session activity', () => {
  afterEach(() => noteInteraction(Number.NEGATIVE_INFINITY));

  it('marks reads as activity only shortly after keyboard or pointer use', async () => {
    const seen: (string | null)[] = [];
    server.use(
      http.get('*/api/projects', ({ request }) => {
        seen.push(request.headers.get(ACTIVITY_HEADER));
        return HttpResponse.json([]);
      }),
    );
    await api('/projects');
    noteInteraction();
    await api('/projects');
    noteInteraction(Date.now() - 61_000);
    await api('/projects');
    expect(seen).toEqual([null, '1', null]);
  });

  it('remembers counted requests, including every write', async () => {
    server.use(
      http.get('*/api/auth/csrf', () =>
        HttpResponse.json({ token: 't', headerName: 'X-CSRF-TOKEN' }),
      ),
      http.post('*/api/tasks', () => HttpResponse.json({ id: 1 })),
      http.get('*/api/projects', () => HttpResponse.json([])),
    );
    const before = lastActivityRequest();
    vi.spyOn(Date, 'now').mockReturnValue(before + 5_000);
    await api('/projects');
    expect(lastActivityRequest()).toBe(before);
    await api('/tasks', { method: 'POST', body: '{}' });
    expect(lastActivityRequest()).toBe(before + 5_000);
    vi.restoreAllMocks();
  });

  it('records interaction from the window until cleaned up', () => {
    const stop = watchInteraction(window);
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(recentlyActive()).toBe(true);
    noteInteraction(Number.NEGATIVE_INFINITY);
    stop();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' }));
    expect(recentlyActive()).toBe(false);
  });

  it('tells listeners when the server ended the session for inactivity', async () => {
    server.use(
      http.get('*/api/projects', () =>
        HttpResponse.json(
          { code: 'SESSION_EXPIRED', detail: 'Signed out after 30 minutes.' },
          { status: 401 },
        ),
      ),
      http.get('*/api/other', () =>
        HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 }),
      ),
    );
    const listener = vi.fn();
    const stop = onSessionExpired(listener);
    const cause = await api('/projects').catch((error: unknown) => error);
    expect(isSessionExpired(cause)).toBe(true);
    expect(listener).toHaveBeenCalledWith('Signed out after 30 minutes.');
    const other = await api('/other').catch((error: unknown) => error);
    expect(other).toBeInstanceOf(ApiError);
    expect(isSessionExpired(other)).toBe(false);
    expect(listener).toHaveBeenCalledTimes(1);
    stop();
  });
});
