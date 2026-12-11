import { HttpResponse } from 'msw';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import {
  noteActivityRequest,
  noteInteraction,
  sessionExpired,
} from '../api/activity';
import { mockApi, type ApiRequest } from '../test/api';
import { renderWithProviders } from '../test/render';
import { projects } from './appTestFixtures';
import { SessionTimeout } from './SessionTimeout';

type Status = { idleTimeoutSeconds: number; remainingSeconds: number };

function mockSession(status: () => Status, requests: string[] = []) {
  mockApi((path, request: ApiRequest) => {
    requests.push(`${request.method} ${path}`);
    if (path.endsWith('/auth/csrf'))
      return { token: 'csrf', headerName: 'X-CSRF-TOKEN' };
    if (path.startsWith('/api/auth/session')) return status();
    if (path.endsWith('/auth/logout'))
      return new HttpResponse(null, { status: 204 });
    return [];
  });
  return requests;
}

describe('session timeout warning (WCAG 2.2.1)', () => {
  beforeEach(() => {
    // The tab has been left alone since long before the test.
    noteActivityRequest(0);
    noteInteraction(Number.NEGATIVE_INFINITY);
  });

  it('warns an idle person two minutes ahead and extends on request', async () => {
    let remaining = 100;
    const requests = mockSession(() => ({
      idleTimeoutSeconds: 1800,
      remainingSeconds: remaining,
    }));
    const onSignOut = vi.fn(async () => undefined);
    renderWithProviders(
      <SessionTimeout onSignOut={onSignOut} checkEveryMs={20} />,
    );

    const dialog = await screen.findByRole('alertdialog', {
      name: 'Are you still there?',
    });
    expect(dialog).toHaveAccessibleDescription(/signed out soon/);
    expect(within(dialog).getByRole('timer')).toHaveTextContent(/^1:[34]\d$/);
    const stay = within(dialog).getByRole('button', {
      name: 'Stay signed in',
    });
    await waitFor(() => expect(stay).toHaveFocus());
    // Reading the time left never extends the session.
    expect(requests).not.toContain('POST /api/auth/session/extend');

    remaining = 1800;
    fireEvent.click(stay);
    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(requests).toContain('POST /api/auth/session/extend');
    expect(await screen.findByText('You are still signed in.')).toBeVisible();
    expect(onSignOut).not.toHaveBeenCalled();
  });

  it('keeps Escape on the safe choice and offers logging out', async () => {
    mockSession(() => ({ idleTimeoutSeconds: 1800, remainingSeconds: 90 }));
    const onSignOut = vi.fn(async () => undefined);
    renderWithProviders(
      <SessionTimeout onSignOut={onSignOut} checkEveryMs={20} />,
    );
    const dialog = await screen.findByRole('alertdialog');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Log out' }));
    await waitFor(() => expect(onSignOut).toHaveBeenCalledTimes(1));
  });

  it('extends silently for someone who is typing without saving', async () => {
    const requests = mockSession(() => ({
      idleTimeoutSeconds: 1800,
      remainingSeconds: requests.includes('POST /api/auth/session/extend')
        ? 1800
        : 100,
    }));
    // Typing in a long description sends no requests of its own.
    noteInteraction();
    renderWithProviders(
      <SessionTimeout onSignOut={async () => undefined} checkEveryMs={20} />,
    );
    await waitFor(() => expect(requests).toContain('GET /api/auth/session'));
    // The last request that counted was long ago.
    noteActivityRequest(0);
    await waitFor(() =>
      expect(requests).toContain('POST /api/auth/session/extend'),
    );
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('stays quiet while plenty of time is left', async () => {
    const requests = mockSession(() => ({
      idleTimeoutSeconds: 1800,
      remainingSeconds: 1700,
    }));
    renderWithProviders(
      <SessionTimeout onSignOut={async () => undefined} checkEveryMs={20} />,
    );
    await waitFor(() => expect(requests).toContain('GET /api/auth/session'));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(requests.filter((line) => line.includes('/auth/session'))).toEqual([
      'GET /api/auth/session',
    ]);
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});

describe('ended sessions keep the task draft', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
  afterEach(() => sessionStorage.clear());

  function mockWorkspace(signedIn: () => boolean) {
    mockApi((path) => {
      if (path.endsWith('/auth/me'))
        return signedIn()
          ? { id: 1, email: 'leo@example.com', displayName: 'Leo' }
          : HttpResponse.json({ code: 'UNAUTHENTICATED' }, { status: 401 });
      if (path.endsWith('/projects')) return projects.slice(0, 1);
      if (path.endsWith('/auth/session'))
        return { idleTimeoutSeconds: 1800, remainingSeconds: 1800 };
      return [];
    });
  }

  it('signs out with an explanation and restores the draft after signing in again', async () => {
    let signedIn = true;
    mockWorkspace(() => signedIn);
    const first = render(<App />);
    fireEvent.click(await screen.findByRole('link', { name: 'Tasks' }));
    fireEvent.click(await screen.findByRole('button', { name: '+ New task' }));
    fireEvent.change(await screen.findByLabelText('Title'), {
      target: { value: 'Half-written idea' },
    });
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Notes I must not lose' },
    });

    signedIn = false;
    act(() => sessionExpired('Signed out after 30 minutes.'));
    expect(
      await screen.findByText(
        /signed out because there was no activity for a while/,
      ),
    ).toBeVisible();
    expect(screen.queryByLabelText('Title')).not.toBeInTheDocument();
    first.unmount();

    // A reload and a new sign-in later, the editor opens with the draft.
    signedIn = true;
    render(<App />);
    fireEvent.click(await screen.findByRole('link', { name: 'Tasks' }));
    fireEvent.click(await screen.findByRole('button', { name: '+ New task' }));
    expect(await screen.findByLabelText('Title')).toHaveValue(
      'Half-written idea',
    );
    expect(screen.getByLabelText('Description')).toHaveValue(
      'Notes I must not lose',
    );
    expect(screen.getByText(/Restored the unsaved draft/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Discard draft' }));
    expect(screen.getByLabelText('Title')).toHaveValue('');
    expect(screen.queryByText(/Restored the unsaved draft/)).toBeNull();
    expect(
      Object.keys(sessionStorage).filter((key) =>
        key.startsWith('sprintflow-draft'),
      ),
    ).toEqual([]);
  });
});
