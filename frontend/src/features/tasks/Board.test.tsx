import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, it, vi } from 'vitest';
import { api } from '../../api/client';
import { openTask, renderWithProviders } from '../../test/render';
import { TasksView } from './TasksView';

vi.mock('../../api/client', () => ({ api: vi.fn() }));

const task = {
  id: 5,
  projectId: 1,
  version: 0,
  key: 'SF-5',
  title: 'Write the release notes',
  description: 'Summarise what changed for customers.',
  status: 'To Do',
  storyPoints: 3,
  assigneeEmail: 'ada@example.com',
  labels: ['docs', 'release', 'customer', 'q4'],
  checklist: [],
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(api).mockImplementation(async (path, request) => {
    if (request?.method === 'PUT' && path === '/tasks/5') {
      const body = JSON.parse(String(request.body)) as typeof task;
      return { ...task, status: body.status, version: 1 };
    }
    if (path === '/tasks?projectId=1') return [task];
    if (path === '/projects/1/role') return { role: 'Owner' };
    if (path === '/projects/1/members')
      return [
        {
          id: 1,
          email: 'ada@example.com',
          role: 'Member',
          displayName: 'Ada Lovelace',
        },
      ];
    return [];
  });
});

it('keeps the card compact and shows people by name', async () => {
  renderWithProviders(<TasksView projectId={1} hasProjects />);
  const card = (await screen.findByText('Write the release notes')).closest(
    'article',
  )!;
  await waitFor(() =>
    expect(
      within(card).getByRole('img', { name: 'Ada Lovelace' }),
    ).toBeInTheDocument(),
  );
  expect(card).not.toHaveTextContent('ada@example.com');
  expect(within(card).getByText('+1')).toBeInTheDocument();
  // Actions live in the detail panel, not on the card.
  expect(within(card).queryByRole('button', { name: 'Edit' })).toBeNull();
  expect(within(card).queryByRole('combobox')).toBeNull();
  const open = within(card).getByRole('button', {
    name: 'SF-5 Write the release notes',
  });
  expect(open).toHaveAccessibleDescription(/Alt\+Right Arrow/);
});

it('opens every detail and action in one panel', async () => {
  renderWithProviders(<TasksView projectId={1} hasProjects />);
  const panel = await openTask('Write the release notes');
  expect(
    within(panel).getByText('Summarise what changed for customers.'),
  ).toBeInTheDocument();
  expect(within(panel).getByText('Ada Lovelace')).toBeInTheDocument();
  for (const name of ['Edit', 'Comments', 'Block', 'Delete'])
    expect(within(panel).getByRole('button', { name })).toBeInTheDocument();
  expect(within(panel).getByRole('combobox', { name: 'Move to' })).toHaveValue(
    'To Do',
  );
});

it('moves a card with Alt+Arrow keys, announces it and keeps focus', async () => {
  renderWithProviders(<TasksView projectId={1} hasProjects />);
  const open = await screen.findByRole('button', {
    name: 'SF-5 Write the release notes',
  });
  await waitFor(() =>
    expect(open.closest('article')).toHaveAttribute('draggable', 'true'),
  );
  open.focus();
  fireEvent.keyDown(open, { key: 'ArrowRight', altKey: true });
  await waitFor(() =>
    expect(api).toHaveBeenCalledWith(
      '/tasks/5',
      expect.objectContaining({ method: 'PUT' }),
    ),
  );
  const put = vi
    .mocked(api)
    .mock.calls.find(([, request]) => request?.method === 'PUT');
  expect(JSON.parse(String(put?.[1]?.body))).toMatchObject({
    status: 'In Progress',
  });
  expect(
    await screen.findByText('Write the release notes moved to In Progress.'),
  ).toBeInTheDocument();
  const column = screen
    .getByRole('heading', { level: 2, name: 'In Progress' })
    .closest('section')!;
  await waitFor(() =>
    expect(
      within(column).getByRole('button', {
        name: 'SF-5 Write the release notes',
      }),
    ).toHaveFocus(),
  );
  // Without Alt the arrow keys stay with the page.
  fireEvent.keyDown(document.activeElement!, { key: 'ArrowRight' });
  expect(vi.mocked(api).mock.calls.filter(([, r]) => r?.method)).toHaveLength(
    1,
  );
});

it('shows active filters as chips that remove them', async () => {
  renderWithProviders(<TasksView projectId={1} hasProjects />);
  await screen.findByText('Write the release notes');
  fireEvent.click(screen.getByText('Filters and export'));
  fireEvent.change(screen.getByLabelText('Filter status'), {
    target: { value: 'Done' },
  });
  await waitFor(() =>
    expect(screen.queryByText('Write the release notes')).toBeNull(),
  );
  const chips = screen.getByRole('list', { name: 'Active filters' });
  const remove = within(chips).getByRole('button', {
    name: 'Remove filter Status: Done',
  });
  expect(remove).toHaveTextContent('Status: Done');
  fireEvent.click(remove);
  expect(
    await screen.findByText('Write the release notes'),
  ).toBeInTheDocument();
  expect(screen.queryByRole('list', { name: 'Active filters' })).toBeNull();
  expect(screen.getByLabelText('Filter status')).toHaveValue('');
  // People are listed by name in the assignee filter.
  expect(
    within(screen.getByLabelText('Filter assignee')).getByRole('option', {
      name: 'Ada Lovelace',
    }),
  ).toBeInTheDocument();
});

it('opens the linked task panel when asked to', async () => {
  renderWithProviders(
    <TasksView
      projectId={1}
      hasProjects
      focusTaskKey="SF-5"
      focusRequestKey="link"
      openFocusTask
    />,
  );
  expect(
    await screen.findByRole('dialog', { name: 'Write the release notes' }),
  ).toBeInTheDocument();
});
