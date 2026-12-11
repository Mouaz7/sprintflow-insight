import {
  test as base,
  expect,
  type Locator,
  type Page,
} from '@playwright/test';
import {
  Api,
  newAccount,
  register,
  removeAccount,
  type Account,
} from './api.ts';

interface Fixtures {
  /** API client sharing cookies with `page`. */
  api: Api;
  /** A registered account whose session is already in the browser context. */
  account: Account;
  /** Uncaught page errors; asserted to be empty after each test. */
  pageErrors: string[];
  /** CSP and Trusted Types violations; asserted to be empty after each test. */
  policyViolations: string[];
}

const policyMessage =
  /CSP violation|Trusted ?Type|TrustedHTML|TrustedScript|Content Security Policy|trusted-types/i;

export const test = base.extend<Fixtures>({
  api: async ({ context }, use) => {
    await use(new Api(context.request));
  },
  account: async ({ api }, use, testInfo) => {
    const account = newAccount(
      testInfo.title.replace(/\W+/g, '-').toLowerCase().slice(0, 24),
    );
    await register(api, account);
    await use(account);
    await removeAccount(api, account);
  },
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await use(errors);
      expect(errors, 'Uncaught errors in the page').toEqual([]);
    },
    { auto: true },
  ],
  // Every flow runs under the app's own enforced CSP and Trusted Types policy.
  // Violations raised by code injected through the DevTools protocol (axe-core
  // runs that way) have no source file and are not the app's.
  policyViolations: [
    async ({ context }, use) => {
      const violations: string[] = [];
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (event) => {
          if (!event.sourceFile) return;
          console.error(
            `CSP violation: ${event.effectiveDirective} blocked ${event.blockedURI || '(inline)'}` +
              ` at ${event.sourceFile}:${event.lineNumber} ${event.sample}`,
          );
        });
      });
      context.on('console', (message) => {
        if (
          message.type() === 'error' &&
          message.text().startsWith('CSP violation:')
        )
          violations.push(message.text());
      });
      context.on('weberror', (error) => {
        if (policyMessage.test(error.error().message))
          violations.push(`Uncaught: ${error.error().message}`);
      });
      await use(violations);
      expect(violations, 'CSP or Trusted Types violations').toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

/** Main navigation entry, whether it is rendered as a button or a router link. */
export function navigationItem(page: Page, name: string): Locator {
  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  return navigation
    .getByRole('button', { name, exact: true })
    .or(navigation.getByRole('link', { name, exact: true }));
}

export async function openView(page: Page, name: string): Promise<void> {
  await navigationItem(page, name).click();
  await expect(
    page.getByRole('heading', { level: 1, name, exact: true }),
  ).toBeVisible();
}

/** Opens the header's account menu and picks an entry, e.g. a theme or language. */
export async function chooseAccountItem(
  page: Page,
  name: string,
): Promise<void> {
  await page.getByRole('button', { name: /(account menu|kontomeny)$/ }).click();
  const menu = page.getByRole('menu');
  await menu
    .getByRole('menuitem', { name, exact: true })
    .or(menu.getByRole('menuitemradio', { name, exact: true }))
    .click();
  await expect(menu).toBeHidden();
}

/** Opens the detail panel of a board card; the panel is named after the task. */
export async function openTaskPanel(card: Locator): Promise<Locator> {
  const title = await card.locator('.task-card-open strong').innerText();
  await card.locator('.task-card-open').click();
  const panel = card.page().getByRole('dialog', { name: title, exact: true });
  await expect(panel).toBeVisible();
  return panel;
}

/** Clicks an action in a card's panel, such as Comments, that opens its own panel. */
export async function taskAction(card: Locator, name: string): Promise<void> {
  const panel = await openTaskPanel(card);
  await panel.getByRole('button', { name, exact: true }).click();
}

/** Closes an open task panel with Escape. */
export async function closeTaskPanel(panel: Locator): Promise<void> {
  await panel.page().keyboard.press('Escape');
  await expect(panel).toHaveCount(0);
}

/** Moves a card to another column through its panel's status field. */
export async function moveTask(card: Locator, status: string): Promise<void> {
  const panel = await openTaskPanel(card);
  const field = panel.getByRole('combobox', {
    name: /^(Move to|Flytta till)$/,
  });
  await field.selectOption(status);
  await expect(field).toHaveValue(status);
  await closeTaskPanel(panel);
}

/** The board column with this heading. */
export function boardColumn(page: Page, name: string): Locator {
  return page.locator('.task-board > section').filter({
    has: page.getByRole('heading', { level: 2, name, exact: true }),
  });
}

export function isoDate(offsetDays: number): string {
  return new Date(Date.now() + offsetDays * 86_400_000)
    .toISOString()
    .slice(0, 10);
}
