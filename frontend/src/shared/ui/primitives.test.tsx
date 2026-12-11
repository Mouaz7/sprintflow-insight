import { act, fireEvent, screen, within } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { expectNoSeriousA11yViolations } from '../../test/axe';
import { renderWithProviders as render } from '../../test/render';
import { Button, CloseButton, IconButton } from './Button';
import { Field } from './Field';
import { Avatar, Badge, colorIndex, initials, personLabel } from './Identity';
import { Menu } from './Menu';
import { Tabs } from './Tabs';
import { TOAST_TIMEOUT_MS, useToast } from './Toast';
import { ConfirmProvider, useConfirm, type ConfirmIntent } from './ui';

// The chosen language is stored, so reset it between tests.
afterEach(() => {
  vi.useRealTimers();
  localStorage.clear();
});

describe('Button', () => {
  it('maps variants to the shared classes and defaults to type button', () => {
    const { container } = render(
      <form onSubmit={(event) => event.preventDefault()}>
        <Button variant="primary">Save</Button>
        <Button variant="danger-outline">Delete</Button>
        <Button busy>Sending</Button>
      </form>,
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveAttribute(
      'type',
      'button',
    );
    expect(screen.getByRole('button', { name: 'Save' })).toHaveClass(
      'primary-action',
    );
    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass(
      'secondary-action',
      'danger-action',
    );
    const busy = screen.getByRole('button', { name: 'Sending' });
    expect(busy).toBeDisabled();
    expect(busy).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('svg')).toHaveLength(0);
  });

  it('gives icon-only buttons an accessible name', async () => {
    const { container } = render(
      <>
        <IconButton icon="more" label="More actions" />
        <CloseButton />
      </>,
    );
    expect(
      screen.getByRole('button', { name: 'More actions' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toBeInTheDocument();
    await expectNoSeriousA11yViolations(container);
  });
});

describe('Field', () => {
  it('ties the label, hint and translated error to the control', async () => {
    const { container } = render(
      <Field
        label="Title"
        hint="Shown on the card"
        error="Could not save task."
        required
      >
        <input />
      </Field>,
      { language: 'SV' },
    );
    const input = screen.getByRole('textbox', { name: /Title/ });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAccessibleDescription(
      'Shown on the card Uppgiften kunde inte sparas. Försök igen.',
    );
    await expectNoSeriousA11yViolations(container);
  });

  it('keeps an existing id and description on the control', () => {
    render(
      <>
        <p id="extra">Extra</p>
        <Field label="Name">
          <input id="name" aria-describedby="extra" />
        </Field>
      </>,
    );
    const input = screen.getByLabelText('Name');
    expect(input).toHaveAttribute('id', 'name');
    expect(input).toHaveAccessibleDescription('Extra');
    expect(input).not.toHaveAttribute('aria-invalid');
  });
});

function ToastDemo() {
  const toast = useToast();
  return (
    <>
      <button type="button" onClick={() => toast('Task saved.')}>
        Save
      </button>
      <button
        type="button"
        onClick={() => toast('Could not save task.', 'error')}
      >
        Fail
      </button>
    </>
  );
}

describe('Toast', () => {
  it('announces success politely and closes it after a while', () => {
    vi.useFakeTimers();
    render(<ToastDemo />);
    const region = screen
      .getByRole('region', { name: 'Messages' })
      .querySelector('[aria-live]')!;
    expect(region).toHaveAttribute('aria-live', 'polite');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(region).toHaveTextContent('Task saved.');
    act(() => vi.advanceTimersByTime(TOAST_TIMEOUT_MS + 10));
    expect(region).not.toHaveTextContent('Task saved.');
  });

  it('keeps errors until they are dismissed and translates them', () => {
    vi.useFakeTimers();
    render(<ToastDemo />, { language: 'SV' });
    fireEvent.click(screen.getByRole('button', { name: 'Fail' }));
    act(() => vi.advanceTimersByTime(TOAST_TIMEOUT_MS * 2));
    const region = screen
      .getByRole('region', { name: 'Meddelanden' })
      .querySelector<HTMLElement>('[aria-live]')!;
    expect(region).toHaveTextContent('Uppgiften kunde inte sparas.');
    fireEvent.click(
      within(region).getByRole('button', { name: 'Stäng meddelandet' }),
    );
    expect(region).toBeEmptyDOMElement();
  });

  it('pauses the timer while the pointer rests on a message', () => {
    vi.useFakeTimers();
    render(<ToastDemo />);
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    const toast = screen.getByText('Task saved.').closest('.toast')!;
    fireEvent.mouseEnter(toast);
    act(() => vi.advanceTimersByTime(TOAST_TIMEOUT_MS * 2));
    expect(screen.getByRole('region', { name: 'Messages' })).toHaveTextContent(
      'Task saved.',
    );
  });
});

describe('Menu', () => {
  function renderMenu(onSelect = vi.fn()) {
    render(
      <>
        <Menu
          trigger="Account"
          items={[
            { key: 'h', heading: 'Language' },
            {
              key: 'en',
              label: 'English',
              checked: true,
              onSelect: () => onSelect('en'),
            },
            {
              key: 'sv',
              label: 'Svenska',
              checked: false,
              onSelect: () => onSelect('sv'),
            },
            { key: 's', separator: true },
            {
              key: 'off',
              label: 'Disabled',
              disabled: true,
              onSelect: () => onSelect('off'),
            },
            {
              key: 'out',
              label: 'Sign out',
              tone: 'danger',
              onSelect: () => onSelect('out'),
            },
          ]}
        />
        <button type="button">Outside</button>
      </>,
    );
    return onSelect;
  }

  it('opens with the keyboard, moves with arrows and returns focus', () => {
    const onSelect = renderMenu();
    const trigger = screen.getByRole('button', { name: 'Account' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(trigger, { key: 'ArrowDown' });
    const menu = screen.getByRole('menu');
    const english = within(menu).getByRole('menuitemradio', {
      name: 'English',
    });
    expect(english).toHaveFocus();
    expect(english).toHaveAttribute('aria-checked', 'true');
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(
      within(menu).getByRole('menuitemradio', { name: 'Svenska' }),
    ).toHaveFocus();
    // The disabled item is skipped.
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(
      within(menu).getByRole('menuitem', { name: 'Sign out' }),
    ).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'ArrowDown' });
    expect(english).toHaveFocus();
    fireEvent.keyDown(menu, { key: 'End' });
    fireEvent.click(within(menu).getByRole('menuitem', { name: 'Sign out' }));
    expect(onSelect).toHaveBeenCalledWith('out');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('closes on Escape and on a click outside', () => {
    renderMenu();
    const trigger = screen.getByRole('button', { name: 'Account' });
    fireEvent.click(trigger);
    fireEvent.keyDown(screen.getByRole('menu'), { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    fireEvent.click(trigger);
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Outside' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('has no serious accessibility violations while open', async () => {
    renderMenu();
    fireEvent.click(screen.getByRole('button', { name: 'Account' }));
    await expectNoSeriousA11yViolations(document.body);
  });
});

describe('Tabs', () => {
  function Controlled() {
    const [tab, setTab] = useState('log');
    return (
      <Tabs
        label="Time"
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'timer', label: 'Timer', content: <p>Timer panel</p> },
          {
            id: 'log',
            label: 'Entries',
            badge: 3,
            content: <p>Entries panel</p>,
          },
          { id: 'report', label: 'Report', content: <p>Report panel</p> },
        ]}
      />
    );
  }

  it('selects with arrow keys, wraps around and shows one panel', async () => {
    const { container } = render(<Controlled />);
    const entries = screen.getByRole('tab', { name: 'Entries 3' });
    expect(entries).toHaveAttribute('aria-selected', 'true');
    expect(entries).toHaveAttribute('tabindex', '0');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Entries panel');
    fireEvent.keyDown(entries, { key: 'ArrowRight' });
    const report = screen.getByRole('tab', { name: 'Report' });
    expect(report).toHaveFocus();
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Report panel');
    fireEvent.keyDown(report, { key: 'ArrowRight' });
    expect(screen.getByRole('tab', { name: 'Timer' })).toHaveFocus();
    fireEvent.keyDown(screen.getByRole('tab', { name: 'Timer' }), {
      key: 'End',
    });
    expect(report).toHaveAttribute('aria-selected', 'true');
    await expectNoSeriousA11yViolations(container);
  });

  it('works without a controlled value', () => {
    render(
      <Tabs
        label="Profile"
        tabs={[
          { id: 'a', label: 'Details', content: 'A' },
          { id: 'b', label: 'Security', content: 'B' },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Security' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('B');
  });
});

describe('Identity', () => {
  it('prefers a display name and derives stable initials and colors', () => {
    expect(personLabel(' Ada Lovelace ', 'ada@example.com')).toBe(
      'Ada Lovelace',
    );
    expect(personLabel('', 'ada@example.com')).toBe('ada@example.com');
    expect(initials('Ada King Lovelace')).toBe('AL');
    expect(initials('demo.developer@example.com')).toBe('DD');
    expect(initials('sam@example.com')).toBe('SA');
    expect(initials('')).toBe('?');
    expect(colorIndex('ada@example.com')).toBe(colorIndex('ADA@example.com'));
    expect(colorIndex('x')).toBeGreaterThanOrEqual(1);
    expect(colorIndex('x')).toBeLessThanOrEqual(5);
  });

  it('names the avatar for screen readers or shows the name beside it', () => {
    render(
      <>
        <Avatar email="demo.owner@example.com" />
        <Avatar name="Sam Berg" email="sam@example.com" showName />
        <Badge tone="danger">Blocked</Badge>
      </>,
    );
    expect(
      screen.getByRole('img', { name: 'demo.owner@example.com' }),
    ).toHaveTextContent('DO');
    expect(screen.getByText('Sam Berg')).toBeInTheDocument();
    expect(screen.getByText('Blocked')).toHaveClass('badge-danger');
  });
});

function ConfirmDemo({ intent }: { intent?: ConfirmIntent }) {
  const confirm = useConfirm();
  const [answer, setAnswer] = useState('');
  return (
    <>
      <button
        type="button"
        onClick={async () =>
          setAnswer(String(await confirm('Remove Sam?', intent)))
        }
      >
        Ask
      </button>
      <output>{answer}</output>
    </>
  );
}

describe('Confirmation intents', () => {
  it('uses a neutral primary button for continue', async () => {
    render(
      <ConfirmProvider>
        <ConfirmDemo />
      </ConfirmProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Do you want to continue?',
    });
    const action = within(dialog).getByRole('button', { name: 'Continue' });
    expect(action).toHaveClass('primary-action');
    fireEvent.click(action);
    expect(await screen.findByText('true')).toBeInTheDocument();
  });

  it('names destructive actions and makes them red, in Swedish too', async () => {
    render(
      <ConfirmProvider>
        <ConfirmDemo intent="remove" />
      </ConfirmProvider>,
      { language: 'SV' },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Ask' }));
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Ta bort detta?',
    });
    expect(dialog).toHaveAccessibleDescription('Remove Sam?');
    const action = within(dialog).getByRole('button', { name: 'Ta bort' });
    expect(action).toHaveClass('danger-button');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Avbryt' }));
    expect(await screen.findByText('false')).toBeInTheDocument();
  });
});
