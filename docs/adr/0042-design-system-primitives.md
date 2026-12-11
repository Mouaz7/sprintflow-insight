# ADR 0042: Design system primitives

Status accepted.

## Context

Screens styled buttons through about eight class families, showed form errors in one banner under the form, kept success messages on screen until the next action, and had no shared menu, tabs, toast or avatar. Every confirmation used the same title and a red Confirm button, also for actions that are not destructive. Radius, shadow, z-index and font sizes were raw values spread across the stylesheets.

## Decision

The theme colors stay as they are. `tokens.css` adds scales for radius, text size, shadow, z-index, focus and motion, and the stylesheets use them instead of raw values. Focus rings share `--focus-width`, `--focus-offset` and `--focus-color`.

`frontend/src/shared/ui` gains:

- `Button`, `IconButton` and `CloseButton`. Variants map onto the existing classes, so screens that still use the classes look the same.
- `Field`, which ties the label, hint and a translated error to its control with `aria-describedby` and `aria-invalid`.
- `ToastProvider` and `useToast` for short status messages in a polite live region. Success and info messages close after six seconds and pause while hovered or focused; errors stay until dismissed.
- `Menu`, a WAI-ARIA menu button. Its menu is named by the trigger, and `label` is only for icon-only triggers, so the spoken name matches the visible text (WCAG 2.5.3).
- `Tabs` with automatic activation, `Avatar` with stable initials and palette colors, and `Badge`.

`useConfirm()(message, intent)` takes an intent (`continue`, `discard`, `delete`, `remove`, `revoke`, `trash`, `disconnect` or `stop`). The intent sets the title and the button text, and only destructive intents get the red button. `EmptyState` is no longer a live region.

## Budgets

The page guide copy ("How this page works") moved to `pageGuides.ts`, which loads when a guide is opened, hovered or focused. That also took the form guide copy out of the entry chunk: the entry chunk fell from 127.67 kB to 116.96 kB gzip. CSS for the primitives raises the CSS total from about 15 kB to 16.1 kB gzip, so the CSS budget moves from 15 kB to 17 kB. The all-JavaScript total counts every lazy chunk; the new primitives and the separate guide chunks bring it to 430.61 kB, so that budget moves from 430 kB to 440 kB. The entry and per-route budgets do not change.

Phase 3 of the usability work adds the compact task card and the task detail panel. The panel loads on the first card opened, so the Tasks route chunk fell from 20.3 kB to 18.4 kB gzip, but the extra chunk and new components bring the all-JavaScript total to 443.6 kB. That budget moves from 440 kB to 450 kB.

The design polish pass gives surfaces and task cards a soft shadow, draws one chevron for every select, adds status dots and pill counts to the board columns and moves the WIP count into the column header. Colors and fonts stay the same; only the two shadow tokens change. The rules bring the CSS total to 17.45 kB gzip, so the CSS budget moves from 17 kB to 18 kB.

## Verification

`primitives.test.tsx` covers keyboard use, focus return, timers, translation and axe for each primitive. Storybook stories under Design system/Primitives have light and dark visual baselines with axe checks.
