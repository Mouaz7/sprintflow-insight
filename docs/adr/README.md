# Architecture decision records

Each record states a decision, the context that forced it, and its consequences. Records are never edited after acceptance; a later record supersedes them.

| # | Decision | Status |
|---|---|---|
| [0001](0001-problem-details-error-catalogue.md) | RFC 9457 problem details with a stable error catalogue | Accepted |
| [0002](0002-sessions-in-postgresql.md) | Sessions in PostgreSQL via Spring Session JDBC | Accepted |
| [0003](0003-token-bucket-rate-limiting.md) | Token-bucket rate limiting per address and per account | Accepted |
| [0004](0004-single-query-access-context.md) | Single-query access context with declared needs | Accepted |
| [0005](0005-postgresql-tests-and-sql-migrations.md) | PostgreSQL tests and SQL-only Flyway migrations | Accepted |
| [0006](0006-modulith-and-transactional-events.md) | Feature services and durable module events | Accepted |
| [0007](0007-boot4-java25.md) | Spring Boot 4 and Java 25 | Accepted |
| [0008](0008-frontend-feature-folders-and-lint.md) | Frontend feature folders, import boundaries and lint gate | Accepted |
| [0010](0010-probabilistic-forecast-models.md) | Probabilistic forecast models selected by backtested CRPS | Accepted |
| [0011](0011-cp-sat-sprint-optimisation.md) | CP-SAT for sprint optimisation with greedy and DP baselines | Accepted |
| [0012](0012-late-task-risk-model.md) | Hand-written regularised logistic regression for late-task risk | Accepted |
| [0013](0013-router-query-and-typed-lexicon.md) | Client routes, query cache and typed lexicon | Accepted |
| [0014](0014-ci-supply-chain.md) | CI pipeline and software supply chain: one build, SBOMs, keyless signing, provenance | Accepted |
| [0015](0015-encryption-and-key-rotation.md) | AES-256-GCM envelopes with fingerprinted keys and re-encryption for rotation | Accepted |
| [0016](0016-postgresql-full-text-search.md) | PostgreSQL full-text search with trigram fallback and in-statement access filtering | Accepted |
| [0017](0017-realtime-stomp-and-sequence-numbers.md) | Session-authenticated STOMP, durable project sequences, replay and task presence | Accepted |
| [0018](0018-design-system-charts-and-visual-baselines.md) | Design foundations, accessible SVG charts and visual baselines | Accepted |
| [0019](0019-epics-dependencies-and-pert.md) | Epics, dependencies and PERT | Accepted |
| [0020](0020-flow-history-wip-and-statistical-review.md) | Flow history, advisory WIP and statistical review | Accepted |
| [0021](0021-joint-bootstrap-delivery-forecasts.md) | Joint bootstrap delivery forecasts | Accepted |
| [0025](0025-personal-project-dashboards.md) | Personal project dashboards and optimistic private layouts | Accepted |
| [0026](0026-mentions-and-email-summaries.md) | Verified mentions, opt-in summaries and authenticated opt-out | Accepted |


| [0022](0022-typed-project-custom-fields.md) | Typed project custom fields | Accepted |
- [0027 – Imports, account portability and retained administrative audit](0027-imports-account-export-and-audit.md)
- [0028 – Project forecast calibration](0028-project-forecast-calibration.md)
- [0029 – Sprint-planning scenarios](0029-sprint-planning-scenarios.md)
- [0030 – Nightly project task risk](0030-nightly-project-task-risk.md)
- [0031 – Task duplicate suggestions and flow control signals](0031-duplicate-and-flow-signals.md)
- [0032 – Project automation and bounded rule execution](0032-automation-rules.md)
- [0033 – Collaborative task and retrospective text](0033-shared-text-crdt.md)
- [0034 – Organizations, teams and row-level security](0034-organization-scope.md)
- [0035 – Authenticator codes and organization sign-in requirements](0035-two-factor-authentication.md)
- [0036 – Passkeys and audit integrity](0036-passkeys-and-audit-integrity.md)
- [0037 – GitHub task links and delivery history](0037-github-task-links.md)
- [0038 – Public API and outgoing webhooks](0038-public-api-and-outbound-webhooks.md)
- [0039 – Observability and service-level objectives](0039-observability-and-slos.md)
- [0040 – Kubernetes and cluster recovery](0040-kubernetes-and-cluster-recovery.md)
- [0041 – Offline workspace](0041-offline-workspace.md)
- [0042 – Design system primitives](0042-design-system-primitives.md)
