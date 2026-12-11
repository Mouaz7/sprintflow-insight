import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { mockSignedIn } from './appTestFixtures';
describe('App.navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.unstubAllGlobals();
  });
  it('keeps the current view and selected project when the workspace is reloaded', async () => {
    mockSignedIn();
    const first = render(<App />);
    const navigation = await screen.findByRole('navigation', {
      name: 'Main navigation',
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Project' }), {
      target: { value: '2' },
    });
    fireEvent.click(within(navigation).getByRole('link', { name: 'Tasks' }));
    await screen.findByRole('heading', { name: 'Tasks' });
    first.unmount();

    render(<App />);
    await screen.findByRole('heading', { name: 'Tasks' });
    expect(screen.getByRole('combobox', { name: 'Project' })).toHaveValue('2');
    expect(
      within(
        screen.getByRole('navigation', { name: 'Main navigation' }),
      ).getByRole('link', { name: 'Tasks' }),
    ).toHaveAttribute('aria-current', 'page');
  });
  it.each(['not-a-view', 'constructor'])(
    'ignores an invalid remembered view: %s',
    async (saved) => {
      sessionStorage.setItem('sprintflow-view-v1:1', saved);
      mockSignedIn();
      render(<App />);
      const navigation = await screen.findByRole('navigation', {
        name: 'Main navigation',
      });
      expect(
        within(navigation).getByRole('link', { name: 'Overview' }),
      ).toHaveAttribute('aria-current', 'page');
    },
  );
  it('does not restore the remembered view of another account', async () => {
    sessionStorage.setItem('sprintflow-view-v1:2', 'profile');
    mockSignedIn();
    render(<App />);
    const navigation = await screen.findByRole('navigation', {
      name: 'Main navigation',
    });
    expect(
      within(navigation).getByRole('link', { name: 'Overview' }),
    ).toHaveAttribute('aria-current', 'page');
  });
  it('marks the current workspace page and provides a profile link in mobile navigation', async () => {
    mockSignedIn();
    render(<App />);
    const navigation = await screen.findByRole('navigation', {
      name: 'Main navigation',
    });
    const overview = within(navigation).getByRole('link', {
      name: 'Overview',
    });
    expect(overview).toHaveAttribute('aria-current', 'page');
    const tasks = within(navigation).getByRole('link', { name: 'Tasks' });
    fireEvent.click(tasks);
    expect(tasks).toHaveAttribute('aria-current', 'page');
    expect(overview).not.toHaveAttribute('aria-current');
    const profile = within(navigation).getByRole('link', { name: 'Profile' });
    fireEvent.click(profile);
    expect(
      await screen.findByRole('heading', { name: 'Your profile' }),
    ).toBeInTheDocument();
    expect(profile).toHaveAttribute('aria-current', 'page');
    expect(tasks).not.toHaveAttribute('aria-current');
  });
  it('folds sidebar groups, remembers the choice and reopens the current group', async () => {
    mockSignedIn();
    const { unmount } = render(<App />);
    const navigation = await screen.findByRole('navigation', {
      name: 'Main navigation',
    });
    const planning = within(navigation).getByRole('button', {
      name: 'Planning',
    });
    expect(planning).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(planning);
    expect(planning).toHaveAttribute('aria-expanded', 'false');
    expect(
      within(navigation).queryByRole('link', { name: 'Backlog' }),
    ).not.toBeInTheDocument();
    expect(localStorage.getItem('sprintflow-nav-collapsed-v1')).toBe(
      '["planNavigation"]',
    );
    unmount();

    render(<App />);
    const again = await screen.findByRole('navigation', {
      name: 'Main navigation',
    });
    const folded = within(again).getByRole('button', { name: 'Planning' });
    expect(folded).toHaveAttribute('aria-expanded', 'false');
    // Opening a page of a folded group, here from the palette, shows it again.
    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true });
    fireEvent.click(
      await screen.findByRole('option', { name: 'Go to backlog' }),
    );
    await waitFor(() =>
      expect(folded).toHaveAttribute('aria-expanded', 'true'),
    );
    expect(
      within(again).getByRole('link', { name: 'Backlog' }),
    ).toHaveAttribute('aria-current', 'page');
  });
  it('gathers profile, language, theme and log out in the account menu', async () => {
    mockSignedIn();
    render(<App />);
    const account = await screen.findByRole('button', {
      name: /account menu$/,
    });
    expect(account).toHaveAttribute('aria-haspopup', 'menu');
    fireEvent.click(account);
    const menu = screen.getByRole('menu');
    expect(
      within(menu).getByRole('menuitemradio', { name: 'English' }),
    ).toHaveAttribute('aria-checked', 'true');
    expect(
      within(menu).getByRole('menuitemradio', { name: 'Svenska' }),
    ).toHaveAttribute('lang', 'sv');
    fireEvent.click(
      within(menu).getByRole('menuitem', { name: 'Switch to dark mode' }),
    );
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(account).toHaveFocus();
    expect(document.querySelector('.workspace-shell')).toHaveAttribute(
      'data-theme',
      'dark',
    );
    fireEvent.click(account);
    expect(
      screen.getByRole('menuitem', { name: 'Switch to light mode' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Log out' })).toBeVisible();
  });
  it('shows whether live updates run and pauses them with one visible toggle', async () => {
    mockSignedIn();
    render(<App />);
    const live = await screen.findByRole('button', {
      name: 'Live, pause live project updates',
    });
    expect(live).toHaveTextContent('Live');
    fireEvent.click(live);
    expect(live).toHaveAccessibleName('Paused, resume live project updates');
    expect(live).toHaveTextContent('Paused');
  });
});
