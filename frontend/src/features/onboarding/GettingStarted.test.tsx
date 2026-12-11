import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { api } from '../../api/client';
import { renderWithProviders } from '../../test/render';
import { GettingStarted } from './GettingStarted';

vi.mock('../../api/client', () => ({ api: vi.fn() }));

let completed = false;
beforeEach(() => {
  completed = false;
  vi.clearAllMocks();
  vi.mocked(api).mockImplementation(async (path, request) => {
    if (path === '/auth/preferences') {
      if (request?.method === 'PUT') completed = true;
      return { onboardingCompleted: completed, savedFilters: '[]' };
    }
    if (path === '/tasks?projectId=1')
      return [{ id: 1, title: 'First', status: 'To Do', storyPoints: 1 }];
    if (path === '/sprints?projectId=1') return [];
    if (path === '/projects/1/members')
      return [{ id: 1, email: 'a@example.com', role: 'Owner' }];
    return [];
  });
});

it('ticks off steps from real data and leads to the next one', async () => {
  const onNavigate = vi.fn();
  renderWithProviders(
    <GettingStarted
      projectId={1}
      onNavigate={onNavigate}
      onNewTask={vi.fn()}
    />,
  );
  const list = await screen.findByRole('region', { name: 'Get started' });
  await waitFor(() =>
    expect(within(list).getByText('2 of 4 steps done')).toBeInTheDocument(),
  );
  expect(within(list).getByText(/Create a project/)).toHaveTextContent(
    'Create a project, Done',
  );
  expect(
    within(list).queryByRole('button', { name: 'New task' }),
  ).not.toBeInTheDocument();
  fireEvent.click(within(list).getByRole('button', { name: 'Open sprints' }));
  expect(onNavigate).toHaveBeenCalledWith('sprints');
});

it('locks project steps until a project exists and can be hidden', async () => {
  renderWithProviders(
    <GettingStarted
      projectId={undefined}
      onNavigate={vi.fn()}
      onNewTask={vi.fn()}
    />,
  );
  const list = await screen.findByRole('region', { name: 'Get started' });
  expect(within(list).getByRole('button', { name: 'New task' })).toBeDisabled();
  expect(within(list).getAllByText('Create a project first')).toHaveLength(3);
  fireEvent.click(within(list).getByRole('button', { name: 'Hide checklist' }));
  await waitFor(() =>
    expect(
      screen.queryByRole('region', { name: 'Get started' }),
    ).not.toBeInTheDocument(),
  );
  expect(api).toHaveBeenCalledWith('/auth/preferences', {
    method: 'PUT',
    body: JSON.stringify({ onboardingCompleted: true }),
  });
});
