<div align="center">

<img src="docs/images/banner.svg" width="100%" alt="SprintFlow Insight: plan sprints, move work and see how delivery is going, in one calm workspace">

<br>

[![Quality](https://github.com/Mouaz7/sprintflow-insight/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/Mouaz7/sprintflow-insight/actions/workflows/quality.yml)
![Java 25](https://img.shields.io/badge/Java-25-ED8B00?style=flat-square&logo=openjdk&logoColor=white)
![Spring Boot 4](https://img.shields.io/badge/Spring_Boot-4-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![React 19](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)
![WCAG 2.2 AA](https://img.shields.io/badge/WCAG_2.2-AA-243047?style=flat-square)
![EN and SV](https://img.shields.io/badge/languages-EN_%C2%B7_SV-BF4B2B?style=flat-square)

[**Get started**](#get-started-in-three-steps) · [**Svensk guide**](docs/getting-started.sv.md) · [Feature guide](docs/workspace-features.md) · [Screenshots](#screenshots)

</div>

![SprintFlow project overview with grouped navigation, delivery metrics and the active sprint](docs/images/screenshots/overview.webp)

SprintFlow Insight is a project workspace for small teams. Plan a sprint, work the board together in real time and read honest numbers about how delivery is going. It runs in the browser or as an installed app, works offline, and speaks English and Swedish in light and dark themes.

## What you get

| | | |
| --- | --- | --- |
| 🗂️ **Calm task board**<br>Compact cards, a detail panel for everything else, drag and drop or Alt+arrow keys, and filters shown as removable chips. | 🧭 **Planning**<br>Ordered backlog, sprint goals, epics with a roadmap and dependencies, PERT estimates and planning poker with private votes. | 👥 **Live collaboration**<br>Updates and presence in real time, comments with @mentions, shared text editing and notifications. |
| 📈 **Insights you can trust**<br>Burndown, cumulative flow, cycle time, WIP limits and delivery forecasts, each with an accessible data table. | ⏱️ **Time and capacity**<br>Timers and manual entries, estimates against actuals and capacity warnings per sprint. | 📴 **Works offline**<br>Install the app, read cached boards and queue moves, comments and time that sync with conflict review. |
| 🔌 **Integrations**<br>GitHub task links, scoped API tokens, signed outgoing webhooks and CSV or Jira import. | 🔐 **Secure by default**<br>Passkeys and two-factor sign-in, encrypted secrets, a verifiable audit log and an inactivity warning before sign-out. | ♿ **Accessible**<br>Keyboard first, checked with Orca, and axe scans for WCAG 2.2 AA in the browser tests. |

New here? The overview shows a short **Getting started** checklist: create a project, add a task, invite a teammate and start a sprint.

## Get started in three steps

You need Git and Docker with Compose. On Windows or macOS, start Docker Desktop first.

**1. Get the code**

```sh
git clone https://github.com/Mouaz7/sprintflow-insight.git
cd sprintflow-insight
```

**2. Start it**

```sh
bash start.sh        # Linux, macOS or WSL
.\start.cmd          # Windows PowerShell
```

The first start builds everything inside Docker and can take a few minutes.

**3. Open http://localhost:8081**

Choose **Create account**, register and create a project or start from a template. There is no default administrator, and Google and email settings can stay empty.

<details>
<summary>More about the Docker start</summary>

Open the app after startup reports **SprintFlow is ready**. Java and Node are only needed for native development; Docker builds them inside the image. The first build needs internet access for dependencies.

The launchers prepare a private `.env`, generating the database password and encryption key once. Keep this file with your backups: replacing its password does not change an existing database user's password, and losing its encryption key makes encrypted values unreadable.

</details>

## Screenshots

| Task board | Task details |
| --- | --- |
| ![Task board with compact cards in four status columns](docs/images/screenshots/board.webp) | ![Task detail panel with assignee, points, due date, a Move to field and task actions](docs/images/screenshots/task-detail.webp) |
| **Search everything** | **On a phone** |
| ![Search palette finding a task by a word in its title](docs/images/screenshots/search-palette.webp) | <img src="docs/images/screenshots/mobile-board-filtered.webp" width="230" alt="Mobile task board showing the search result count and a matching task card"> |

<details>
<summary>All views: planning, collaboration, insights, dark mode and mobile</summary>

| View | Screenshot |
| --- | --- |
| Projects | [Project list](docs/images/screenshots/projects.webp) |
| Backlog | [Prioritized stories](docs/images/screenshots/backlog.webp) |
| Sprints | [Sprint planning and history](docs/images/screenshots/sprints.webp) |
| Roadmap | [Epics and planned dates](docs/images/screenshots/roadmap.webp) |
| Planning poker | [Revealed votes and disagreement](docs/images/screenshots/poker.webp) |
| Time and capacity | [Logged time and estimates](docs/images/screenshots/time.webp) |
| Custom fields | [Typed project fields](docs/images/screenshots/custom-fields.webp) |
| Comments | [Live discussion and an @mention](docs/images/screenshots/task-comments.webp) |
| Dashboard | [Personal project widgets](docs/images/screenshots/dashboard.webp) |
| Flow | [Cumulative flow, WIP and cycle times](docs/images/screenshots/flow.webp) |
| Forecasts | [Delivery probabilities and assumptions](docs/images/screenshots/forecast.webp) |
| Metrics | [Sprint progress](docs/images/screenshots/metrics.webp) |
| Calendar and retrospective | [Calendar](docs/images/screenshots/calendar.webp) · [Team retrospective](docs/images/screenshots/retrospective.webp) |
| Import and audit | [CSV and Jira import, audit log](docs/images/screenshots/import-audit.webp) |
| Activity, trash and profile | [Activity](docs/images/screenshots/activity.webp) · [Trash](docs/images/screenshots/trash.webp) · [Profile](docs/images/screenshots/profile.webp) · [Email preferences](docs/images/screenshots/email-preferences.webp) |
| Sharing and sign-in | [Public report snapshot](docs/images/screenshots/shared-report.webp) · [Sign-in](docs/images/screenshots/sign-in.webp) |
| Dark mode | [Board](docs/images/screenshots/board-dark.webp) · [Metrics](docs/images/screenshots/metrics-dark.webp) · [Organizations](docs/images/release/organizations-dark.webp) · [Webhooks](docs/images/release/outgoing-webhooks-dark.webp) · [Offline board](docs/images/release/offline-board-dark.webp) |
| Mobile | [Overview](docs/images/screenshots/mobile-overview.webp) · [Board](docs/images/screenshots/mobile-board.webp) · [Navigation](docs/images/screenshots/mobile-navigation.webp) |
| Organizations | [Light](docs/images/release/organizations-light.webp) |
| Outgoing webhooks | [Light](docs/images/release/outgoing-webhooks-light.webp) |
| Offline task board | [Light](docs/images/release/offline-board-light.webp) |

The screenshots come from the packaged application with demo accounts and data in PostgreSQL. The manifests record sizes, SHA-256 hashes and source revisions: [core views](docs/images/screenshots/manifest.json) · [release views](docs/images/release/manifest.json) · [how to capture them](docs/testing.md#readme-screenshots-d1).

</details>

## How it is built

```mermaid
flowchart LR
  browser["Browser or installed app<br/>React 19, TypeScript, Vite"]
  subgraph server["One Spring Boot 4 service (Java 25)"]
    api["REST API and WebSocket"]
    modules["Spring Modulith modules<br/>workspace, planning, reporting,<br/>notifications, realtime, auth"]
    events["Durable domain events"]
  end
  db[("PostgreSQL 16<br/>data, sessions, Flyway")]
  files[("Attachment files")]
  browser -- "same origin" --> api
  api --> modules
  modules --> events
  events --> modules
  modules --> db
  modules --> files
```

Spring Boot serves the built frontend and the API from one address. The frontend is organized in feature folders with lazy routes. Backend modules talk through durable domain events, which also drive notifications and live updates. Read more in [Architecture](docs/architecture.md), the [module diagrams](docs/architecture/all-docs.adoc) and the [decision records](docs/adr/README.md).

## For developers

<details>
<summary>Native development and hot reload</summary>

Use a **Java 25 JDK**, **Node 24** and Docker for PostgreSQL. On Windows:

```powershell
.\start.cmd -Native
```

The launcher builds the frontend, imports `.env`, starts the database and runs Spring Boot. On Linux/macOS the equivalent manual sequence is:

```sh
bash scripts/env-bootstrap.sh
docker compose up -d --wait postgres
set -a
. ./.env
set +a
npm ci --prefix frontend
npm run build --prefix frontend
cd backend
./mvnw spring-boot:run
```

These manual commands use the default database/app ports from `.env.example`. If you change host ports, also set `SPRINTFLOW_DB_URL`, `SPRINTFLOW_PUBLIC_URL` and `PORT` for the native process. Maven alone does not read `.env`.

For frontend hot reload, keep the backend running, then run `npm run dev --prefix frontend`. Vite serves port 5173 and proxies API/WebSocket traffic to localhost:8081. See the [frontend guide](frontend/README.md) and [backend guide](backend/README.md).

</details>

<details>
<summary>Configuration, data and backups</summary>

Private settings belong in `.env`, which Git and Docker's build context exclude. Use [.env.example](.env.example) as the complete public template.

| Setting | Purpose |
| --- | --- |
| `SPRINTFLOW_DB_PASSWORD` | Required database password; generated by the launchers |
| `SPRINTFLOW_ENCRYPTION_KEY` | Required Base64 key of 32 random bytes; generated once |
| `SPRINTFLOW_ENCRYPTION_PREVIOUS_KEYS` | Readable retired keys during [two-stage key rotation](docs/adr/0015-encryption-and-key-rotation.md) |
| `SPRINTFLOW_DB_URL`, `SPRINTFLOW_DB_USER` | Native database connection; Compose uses its internal service |
| `SPRINTFLOW_APP_PORT`, `SPRINTFLOW_DB_PORT` | Local published ports, default 8081 and 5432 |
| `SPRINTFLOW_PUBLIC_URL` | Browser address for reset and email links; update when changing the app URL |
| `SPRINTFLOW_COOKIE_SECURE` | Secure cookies by default; launchers set false for local HTTP |
| `SPRINTFLOW_GOOGLE_CLIENT_ID` | Optional Google OAuth Web client ID; no client secret is stored |
| `SPRINTFLOW_SMTP_HOST`, `SPRINTFLOW_SMTP_PORT` | SMTP server, default Gmail port 587 with required STARTTLS |
| `SPRINTFLOW_SMTP_USERNAME`, `SPRINTFLOW_SMTP_PASSWORD` | Optional sender and app password for recovery and email summaries |
| `SPRINTFLOW_CONTAINER_UID`, `SPRINTFLOW_CONTAINER_GID` | Upload directory ownership, default 1000:1000 |

See [account services](docs/account-services.md) for Gmail/Google setup, `.\configure-account-services.ps1` for private Windows entry, and the [schema](docs/data-schema.md) for persisted data. Compose binds both published ports to localhost. Production HTTPS must use secure cookies and the correct public URL.

```sh
docker compose stop                   # Stop; keep data
docker compose up -d --wait            # Start existing containers
bash start.sh                         # Rebuild changed code
docker compose logs --tail 100 app     # Diagnose startup
docker compose down                   # Remove containers; keep the volume
```

The database uses the `sprintflow-insight_sprintflow-postgres` volume; uploads use `backend/data`. Back up both plus the encryption keys. `docker compose down -v` deletes database volumes and is not a normal stop command. Existing releases using the old Java V8 migration need the documented [one-time Flyway upgrade procedure](docs/adr/0005-postgresql-tests-and-sql-migrations.md).

If startup fails, check Docker availability, free ports and the original `.env` database password. Upload errors on Linux usually need matching directory ownership. [Health](http://localhost:8081/actuator/health) reports readiness without exposing configuration.

</details>

<details>
<summary>Tests and quality gates</summary>

Build the frontend before Maven so the server package includes the UI:

```sh
npm ci --prefix frontend
npm run check --prefix frontend
cd backend
./mvnw clean verify
cd ..
npm ci --prefix scripts
npm run check --prefix scripts
npm run repository --prefix scripts
```

With Java 25 and Docker running, Testcontainers creates disposable PostgreSQL databases. Tests do not use `.env` or a developer database. Verification includes endpoint/role contracts, jqwik properties, Toxiproxy faults and JaCoCo coverage floors. Use `mvnw.cmd` on Windows. [Testing](docs/testing.md) documents the coverage and bounded PIT mutation gates and reports.

Run browser tests against a disposable running app/database:

```sh
npm ci --prefix frontend/e2e
cd frontend/e2e
npx playwright install chromium
E2E_BASE_URL=http://127.0.0.1:8081 npm test
```

The real-database suite covers account, role, planning, collaboration, custom-field, analytics, time, dashboard, import/export and email-preference flows; axe rejects serious/critical accessibility findings. Fixture-based [responsive, guidance and Trusted Types checks](docs/testing.md) provide additional UI evidence. The screenshot generator is documented [here](docs/testing.md#readme-screenshots-d1).

GitHub Actions runs frontend/repository checks, a Maven `verify`, Docker startup/restart checks, secret/dependency scans, PIT, Playwright/axe, Storybook, Trivy, ZAP and k6. CodeQL and Scorecard have separate workflows. Actions and base images are pinned. On `main`, a passing pipeline publishes the tested image to `ghcr.io/mouaz7/sprintflow-insight` with cosign signing, SLSA provenance and an SBOM attestation. See [supply chain](docs/security/supply-chain.md).

</details>

<details>
<summary>Kubernetes</summary>

The Helm chart configures multiple replicas, RabbitMQ STOMP, shared PostgreSQL sessions and recovery from a lost pod. The CI job rolls from the previous image to the current image and exercises WebSocket recovery through Ingress. [Deployment guide](docs/adr/0040-kubernetes-and-cluster-recovery.md) · [Verification](docs/evaluation/kubernetes.md).

</details>

## Documentation

| Document | Contents |
| --- | --- |
| [Getting started in Swedish](docs/getting-started.sv.md) | Local startup and first use |
| [Workspace guide](docs/workspace-features.md) | Features, permissions and conflict behavior |
| [Architecture](docs/architecture.md) / [ADRs](docs/adr/README.md) | Modules and design decisions |
| [Schema](docs/data-schema.md) / [OpenAPI](docs/openapi.yaml) | Data and HTTP contracts |
| [Metric definitions](docs/metrics-definition.md) | Calculations, assumptions and limits |
| [Testing](docs/testing.md) | Commands, reports, browser checks and screenshots |
| [Evaluation report](docs/evaluation/report.md) / [Accessibility coverage](docs/evaluation/accessibility-coverage.md) | Measured results and accessibility evidence |
| [Collaborative text](docs/collaboration.md) | Task descriptions, retrospective notes and STOMP protocol |
| [Security review](docs/security-review.md) / [ASVS](docs/security/asvs.md) | Security boundaries and verification |
| [Definition of Done](docs/definition-of-done.md) | Completion criteria |

Source: `backend/` (API/modules/migrations), `frontend/` (app), `frontend/e2e/` (browser tests), `scripts/verification/` (tooling), `.github/workflows/` (CI), and `docs/` (guides and evidence).

Found a bug or have an idea? Open a [GitHub issue](https://github.com/Mouaz7/sprintflow-insight/issues).
