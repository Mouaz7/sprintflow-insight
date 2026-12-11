import { expect, test } from '../support/fixtures.ts';
import { expectAccessible } from '../support/a11y.ts';

type SessionStatus = { idleTimeoutSeconds: number; remainingSeconds: number };

test('reports the idle limit and extends it on request', async ({
  api,
  account,
}) => {
  // The account fixture signs the API context in.
  expect(account.email).toContain('@');
  const status = await api.json<SessionStatus>('/auth/session');
  expect(status.idleTimeoutSeconds).toBe(1800);
  expect(status.remainingSeconds).toBeGreaterThan(1700);
  const extended = await api.json<SessionStatus>(
    '/auth/session/extend',
    'POST',
  );
  expect(extended.remainingSeconds).toBeGreaterThanOrEqual(1790);
});

test('keeps an unsaved task draft through a reload and lets it go on request', async ({
  page,
  api,
  account,
}) => {
  await api.json('/projects', 'POST', {
    name: 'Session drafts',
    description: account.email,
    key: 'SD',
  });
  await page.goto('/tasks');
  await page.getByRole('button', { name: /New task/ }).click();
  const editor = page.getByRole('dialog', { name: 'New task' });
  await editor
    .getByRole('textbox', { name: 'Title', exact: true })
    .fill('Write release notes');
  await editor
    .getByRole('textbox', { name: 'Description', exact: true })
    .fill('Cover the inactivity warning');

  await page.reload();
  await page.getByRole('button', { name: /New task/ }).click();
  const restored = page.getByRole('dialog', { name: 'New task' });
  await expect(
    restored.getByRole('textbox', { name: 'Title', exact: true }),
  ).toHaveValue('Write release notes');
  await expect(
    restored.getByRole('textbox', { name: 'Description', exact: true }),
  ).toHaveValue('Cover the inactivity warning');
  await expect(restored.getByText(/Restored the unsaved draft/)).toBeVisible();
  await expectAccessible(page, 'restored-task-draft');

  await restored.getByRole('button', { name: 'Discard draft' }).click();
  await expect(
    restored.getByRole('textbox', { name: 'Title', exact: true }),
  ).toHaveValue('');
  await page.keyboard.press('Escape');
  await expect(restored).toHaveCount(0);
});
