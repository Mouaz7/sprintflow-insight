# Frontend

React/TypeScript with Vite. See the [main guide](../README.md) for the complete Docker start and configuration.

For development, use Node 24 and start the backend with `start.cmd -Native` from the repository root. In this directory:

```sh
npm ci
npm run dev
npm run check
```

The development server proxies API requests to Spring Boot on port 8081. `npm run check` runs ESLint, Prettier, the TypeScript check, Vitest, the production build of `dist` (which Maven includes in the server package) and the bundle size limits; `npm run format` fixes formatting. Code is organised in `src/app`, `src/features/<name>`, `src/shared` and `src/api` ([ADR 0008](../docs/adr/0008-frontend-feature-folders-and-lint.md)). Do not commit `node_modules` or `dist`.

### Routes, data and text

Every workspace view has a URL (`/tasks`, `/backlog`, …), `/report/:token` opens a shared report and `/reset-password?token=…` the new-password form; old `?report=`/`?resetToken=` links redirect. Views are lazy chunks. Read server data with TanStack Query hooks (`src/api/queries.ts`, `features/<name>/queries.ts`) and refresh after writes with `afterProjectWrite` or `setQueryData`; do not fetch in effects (`react-hooks/set-state-in-effect` is on). Put user-facing text in the feature's typed lexicon (`features/<name>/i18n.ts`, `defineLexicon({ EN, SV })`) and read it with `useT`; a key missing from either language does not compile. Plurals and dates use the lexicon formatter (`f.plural`, `f.date`). Tests answer API calls through MSW (`mockApi` in `src/test/api.ts`) and render with `renderWithProviders`. See [ADR 0013](../docs/adr/0013-router-query-and-typed-lexicon.md).

### Building blocks

Reuse the shared pieces in `src/shared/ui` before writing new markup. They keep the same tokens (`src/shared/styles/tokens.css`), focus ring and dark mode everywhere:

| Piece                                  | Use it for                                                                                               |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `Button`, `Field`                      | Actions in five variants, and labelled inputs whose hint and error are linked with `aria-describedby`    |
| `Drawer`, `useConfirm`                 | Side panels that trap focus and keep it while saving; confirmations with their own title and action text |
| `Menu`, `Tabs`                         | Overflow and account menus with arrow keys; tab lists with roving focus                                  |
| `Toast`                                | Short success and info messages that do not move focus                                                   |
| `Avatar`, `Badge`                      | People shown by name and initials, never by email; small status labels                                   |
| `EmptyState`, `Skeleton`, `ErrorState` | The loading, empty and failed states of a view, with a next step or a retry                              |

Unsaved form input that should survive an ended session goes through `shared/lib/formDraft.ts`. The API client marks requests as activity only after real keyboard, pointer or touch use (`src/api/activity.ts`), so polling never keeps an idle session alive.

The checks below that use API fixtures can also run against the production build without a backend: `npm run build && npx vite preview --port 4173`, then set `SPRINTFLOW_QA_URL=http://127.0.0.1:4173`.

### Responsive layout verification

With the app running, run `npm run responsive --prefix scripts` from the repository root
(or `npm run responsive` from `scripts`). This uses Playwright with isolated API fixtures;
no real account or project data is modified. Install a compatible Chromium with
`npx playwright install chromium` from `scripts` if needed.

`SPRINTFLOW_QA_URL` selects the app URL (default `http://127.0.0.1:8081`).
`PLAYWRIGHT_EXECUTABLE_PATH` optionally selects an existing Chromium executable.
The check covers the workspace views, both languages/themes, empty/populated workspaces,
320–2560 px, breakpoint edges, landscape, an emulated 200% desktop zoom viewport,
touch targets, menus, keyboard focus, panels, notifications and login.
Screenshots and JSON results are written to `artifacts/responsive/`.
After a Docker build, rerun against port 8081 to verify the served production assets.

### End-to-end tests

`e2e/` is a separate Playwright package (its own lockfile, so the production build
and Docker image never install test tooling). With the app and database running
(`./start.sh`, or Docker Compose as in CI):

```sh
npm ci --prefix e2e
npx --prefix e2e playwright install chromium
E2E_BASE_URL=http://127.0.0.1:8081 npm run e2e
```

The suite registers disposable accounts against the real backend and database, covers
sign-up, sign-out and sign-in, project/sprint/story/task creation with persistence after
reload, planning a story into a sprint, the project role matrix and ownership transfer,
and runs axe-core on each visited view in light and dark mode. Serious or critical axe
findings fail the test. Every test removes the accounts and projects it created.
The HTML report is written to `e2e/playwright-report/`. See
[the testing guide](../docs/testing.md#end-to-end-tests-a8).

### Examples and guidance

Workspace pages include keyboard-operable help. Creation/editing forms
show contextual examples in empty fields and expandable explanations in Swedish
and English. Examples are placeholders, never prefilled or saved data.

Run `npm run guidance --prefix scripts` against the local app. This uses API fixtures
to check expanded help at mobile, tablet, desktop and landscape sizes, keyboard
operation, unchanged drafts and empty input values. Screenshots and results are
written to `artifacts/guidance/`. The save-visibility check above separately verifies
real writes with a disposable account.

### Documentation screenshots

The README images are captured from the packaged application and real PostgreSQL using fictional demo data. See [the regeneration procedure](../docs/testing.md#readme-screenshots-d1). Keep this separate from layout-fixture evidence.
