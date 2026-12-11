import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
  type RenderOptions,
} from '@testing-library/react';
import { expect } from 'vitest';
import type { ReactElement, ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import type { Language } from '../api/contracts';
import { createQueryClient } from '../api/queries';
import { LanguageProvider } from '../shared/i18n/LanguageProvider';
import { ThemeProvider } from '../shared/theme/ThemeProvider';
import { ToastProvider } from '../shared/ui/Toast';

export type ProviderOptions = {
  language?: Language | undefined;
  path?: string | undefined;
};

/** The application providers around a component under test. */
export function TestProviders({
  children,
  language,
  path = '/',
  client,
}: ProviderOptions & { children: ReactNode; client: QueryClient }) {
  return (
    <QueryClientProvider client={client}>
      <LanguageProvider initial={language}>
        <ThemeProvider>
          <ToastProvider>
            <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
          </ToastProvider>
        </ThemeProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export function renderWithProviders(
  ui: ReactElement,
  { language, path, ...options }: ProviderOptions & RenderOptions = {},
) {
  const client = createQueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <TestProviders language={language} path={path ?? '/'} client={client}>
      {children}
    </TestProviders>
  );
  return { client, ...render(ui, { wrapper, ...options }) };
}

/** Opens a task's detail panel from its board card and returns the panel. */
export async function openTask(title: string): Promise<HTMLElement> {
  const card = (await screen.findByText(title)).closest('article');
  const open = card?.querySelector<HTMLButtonElement>('.task-card-open');
  if (!open) throw new Error(`No card for ${title}`);
  fireEvent.click(open);
  return screen.findByRole('dialog', { name: title });
}

/** Closes the open task panel with its close button. */
export async function closeTask(panel: HTMLElement): Promise<void> {
  fireEvent.click(within(panel).getByRole('button', { name: 'Close panel' }));
  await waitFor(() => expect(panel).not.toBeInTheDocument());
}
