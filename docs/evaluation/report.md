# SprintFlow Insight — evaluation

## Introduction

This evaluation asks how SprintFlow's workspace responds under a fixed read load, how its planning models behave on known workloads, and whether live features remain usable as demand grows. RQ1 compares the application before and after the runtime and feature upgrades. RQ2–RQ4 evaluate forecasting, sprint planning and late-task risk. RQ5 covers accessibility and perceived usability. RQ6 measures live task and collaborative-text delivery.

## Background

SprintFlow combines a project-scoped PostgreSQL application, a React client, scenario models and a STOMP transport. Forecasts estimate future throughput with count distributions and bootstrap samples. Sprint planning compares feasible plans under capacity and dependency constraints. The risk model predicts whether an unfinished task stays incomplete at sprint end. Project events have a sequenced replay log, while collaborative descriptions use Yjs updates.

## Method

| Question | Population and protocol | Measures |
| --- | --- | --- |
| RQ1 | One fixed 23-task Scrum fixture. One warm-up user for ten iterations, then five users for 20 seconds. Matched Java heap and processor flags, same workstation and PostgreSQL 16.15. | Request p95, throughput, failures and database statement calls over the complete fixture run. |
| RQ2 | Three Apache Jira project series and three seeded 26-week synthetic series. Eight starting weeks, two-week horizon and 17 rolling origins per series. Forecast seed `20261120`, generator seed `2026112201`. | CRPS, MAE, central interval coverage and PIT histograms. |
| RQ3 | Sixty-four dependency and capacity fixtures at 20, 50, 100 and 200 stories. Seed `20261115 + 1000 × size + instance`. | Feasibility, objective, bound, optimality gap and solution time. |
| RQ4 | Apache Jira feature snapshots with a chronological 2021-01-01 boundary. Feature data predates the outcome, and straddling issues are dropped. | ROC AUC, Brier score and calibration bins. |
| RQ5 | Browser checks of representative flows and a separate usability session for each participant. Use Brooke's ten-item instrument after the tasks and before debriefing. | Accessibility findings by criterion. The SUS protocol for at least five participants is prepared but outside this evaluation. |
| RQ6 | Ten, 50, 100, 250 and 500 authenticated STOMP clients on loopback. Three measured task events and Yjs updates per level after a warm-up event. | Complete delivery count and median, p95 and maximum delivery latency. |

The WCAG 2.2 AA evaluation combines automated checks with keyboard, focus, zoom and assistive-technology review of the selected flows. The usability protocol asks participants to create a task, move it, find a report and resolve a conflicting edit using fixtures. Capture completion and observations during the task. Collect ten anonymous ratings immediately afterward. Store only ordered responses `q1,q2,q3,q4,q5,q6,q7,q8,q9,q10` with values 1–5 in an external CSV. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) · [Brooke's SUS chapter](https://www.taylorfrancis.com/chapters/edit/10.1201/9781498710411-35/sus-quick-dirty-usability-scale-john-brooke).

### Usability session procedure

1. Give every participant the same app revision, browser and starting project. Reset the fixture between sessions. Explain that the study evaluates the workspace and participation is voluntary.
2. Use the same four prompts in order. Ask the participant to create a task with a supplied title, move it to In Progress, find the project metrics, then resolve an offline edit conflict. For the final task, open the cached board offline and have the participant move the comparison task. Apply a second edit from a connected session before reconnecting the participant's browser. Ask the participant to keep the server version.
3. Record whether each task was completed and whether it required help. Capture usability observations without recording identifying details. Keep any interventions consistent across sessions.
4. Immediately after the tasks, give each participant Brooke's ten statements in their original order, using the five-point agreement scale described in the instrument. Collect the ratings before discussing the session. Give participants the same questionnaire language for all sessions and report the language used.
5. Export one row per complete questionnaire without names, accounts or timestamps. Provide it through `EVAL_SUS_CSV` and report the number of valid responses alongside the aggregate score.

Use the facilitator guide for the exact study prompts, comparison-task setup and CSV header. [Swedish facilitator guide](sus-session.sv.md).

## Implementation

Run `make eval` with Java 25, Maven and Node 24. Results go to `artifacts/evaluation` by default. The runner reproduces the committed aggregate Jira analyses, generates the synthetic series and invokes the existing solver and risk benchmarks. It keeps the private usability CSV outside the repository.

- Set `EVAL_SUS_CSV` to the anonymous response CSV for SUS scoring.
- For RQ1, provide `EVAL_HTTP_BEFORE_URL`, `EVAL_HTTP_AFTER_URL`, `EVAL_HTTP_BEFORE_DATABASE` and `EVAL_HTTP_AFTER_DATABASE`. Use disposable apps on `127.0.0.1`, k6 2.4.0 and a PostgreSQL server with `pg_stat_statements` loaded and installed in both databases. Use `PGHOST`, `PGPORT` and `PGUSER` for the fixture database connection.
- For RQ6, install the locked script dependencies with `npm ci --prefix scripts` and set `EVAL_REALTIME_SINGLE_URL` and `EVAL_REALTIME_CLUSTER_URL` to the respective disposable endpoints. Use the same application image and broker across the replica comparison. `EVAL_REALTIME_CLIENTS` can select a smaller smoke sample from the supported range.
- The quality workflow's `evaluate_replicas` input runs RQ6 in one kind cluster. It measures with two ready replicas, scales the disposable release to one replica and measures again. The artifact records both sets of measurements.

### Reproduction and access checks

On the report revision `d7ba4e6`, `make eval` reproduced the forecast tables and both risk outputs byte for byte. All 160 solver rows matched the recorded fixture, solver outcomes and bounds when excluding measured runtimes. The archived k6 reports retain the request protocol and measured results. Each of the one- and two-replica kind reports records complete delivery for both streams at all five load levels. The runner reports SUS separately when participant responses are supplied. [Technical results](results/) · [Solver benchmark](sprint-plan-solvers.md).

The evaluation uses the existing REST and STOMP interfaces documented in OpenAPI and the realtime and collaboration design records. The report branch carries the same `docs/openapi.yaml` file as the application baseline. The successful `d7ba4e6` CI run passed 32 project-access, event-log and WebSocket integration cases, including all four project roles and access rejections for outsiders. The shared-text documentation contains the STRIDE review for the collaboration interfaces exercised by the benchmark. [OpenAPI](../openapi.yaml) · [Realtime ADR](../adr/0017-realtime-stomp-and-sequence-numbers.md) · [Collaboration threat review](../collaboration.md#threat-review) · [CI test artifacts](https://github.com/Mouaz7/sprintflow-insight/actions/runs/45039284362).

## Results

### RQ1 — workspace reads

The A3 package from `f1cc7eb` on Java 17 and the newer B13 app on Java 25 served the same fixture on 22 November 2026. k6 recorded zero HTTP errors in both measured windows.

| Variant | Measured requests | Requests/s | p95 (ms) | SQL calls over full workload |
| --- | ---: | ---: | ---: | ---: |
| A3 | 2,295 | 114.75 | 18.08 | 24,629 |
| B13 | 2,265 | 113.25 | 18.22 | 26,239 |

The measured request rate differed by 1.5 requests/s. The full-workload SQL bracket includes fixture creation, warm-up, scheduler work and cleanup. [Before](results/http-before.json) · [After](results/http-after.json) · [SQL counts](results/http-sql-counts.csv).

### RQ2 — forecast calibration

The checked-in Jira snapshot reproduced byte for byte. Gamma–Poisson selected for HADOOP, exponentially weighted Poisson for HBASE and bootstrap for KAFKA. HBASE's observed 95% coverage reached 47.1% during a period with bulk closures. [Jira backtest](apache-jira-backtest.md).

| Synthetic series | Selected model | CRPS | MAE | 50% / 85% / 95% coverage |
| --- | --- | ---: | ---: | --- |
| Stable Poisson | Gamma–Poisson | 2.768 | 4.294 | 47.1% / 88.2% / 100% |
| Step change | Exponentially weighted Poisson | 8.704 | 10.235 | 41.2% / 47.1% / 52.9% |
| Intermittent | Bootstrap | 11.508 | 17.059 | 23.5% / 94.1% / 100% |

[Synthetic backtest output](results/forecast-synthetic.tsv).

### RQ3 — solver quality

CP-SAT proved an optimum in all 64 fixed cases in the recorded comparison. It matched dynamic programming across the 32 supported dependency forests. The largest five-member group improved on greedy in eight of eight cases, with a recorded median CP-SAT time of 116.8 ms. The timing and bound summaries are retained with the model and fixture version. [Solver benchmark and raw CSV](sprint-plan-solvers.md).

### RQ4 — late-task risk

The 48-observation holdout contained 12 late outcomes. The smoothed pooled base rate returned AUC 0.5000 and Brier 0.1948. Pooled logistic regression returned AUC 0.4560 and Brier 0.3503. Calibration bins show substantial underestimation in part of the holdout. [Cohort, metrics and calibration](apache-jira-risk.md).

### Mutation coverage for the algorithm packages

The PIT XML from the successful run for `9ab9794` was grouped by mutated class package. The table uses PIT's `detected` flag and lists killed mutants and timeouts explicitly. All three packages exceeded the 70% issue threshold even when counting only killed mutants. [CI run and mutation artifact](https://github.com/Mouaz7/sprintflow-insight/actions/runs/45005333725).

| Package under `com.sprintflowinsight` | Mutants | Killed | Timed out | Detected |
| --- | ---: | ---: | ---: | ---: |
| `forecast` | 578 | 506 | 17 | 90.48% |
| `planning.optimizer` | 500 | 445 | 5 | 90.00% |
| `risk` | 506 | 465 | 1 | 92.09% |

The same run passed the forecast, planning and risk unit suites, including their jqwik properties. `ForecastIntegrationTest` and `TaskRiskIntegrationTest` passed all 14 cases. The CI run publishes the underlying test reports.

### RQ5 — usability and accessibility

The browser suite includes axe checks and keyboard flows for the documented views, including offline recovery. A focused Chromium review on the B13 package (`5cfbc24`) used a disposable project with one task. It produced these observations. [Browser verification](../testing.md).

| WCAG 2.2 criterion | Browser action and observed result |
| --- | --- |
| 2.1.1 Keyboard and 2.4.3 Focus Order | Reached New task, Title and Create task by Tab and created a task using the keyboard. Then used Arrow Down and Enter on Move to. The server recorded the task in In Progress. |
| 2.1.1 Keyboard and 2.4.7 Focus Visible | Moved the task offline using the keyboard and edited it from a connected session. After reconnecting, Keep server version had a visible focus indicator. Enter resolved the conflict and retained the connected edit. |
| 2.1.2 No Keyboard Trap and 2.4.3 Focus Order | Opened Comments with Enter and pressed Tab eight times. Focus started and stayed inside the panel. Escape closed it and returned focus to the Comments button. |
| 2.4.3 Focus Order | Activated Metrics in the navigation with Enter. The Metrics heading received focus when the route rendered. |
| 2.4.1 Bypass Blocks and 2.4.7 Focus Visible | Pressed Tab after directly loading Tasks. Skip to content received visible focus. Enter moved focus to the workspace main landmark. |
| 1.4.10 Reflow | Opened Tasks, Organizations, Automation with Outgoing webhooks expanded, and Metrics at 320 CSS pixels. The document and main region each measured 320 CSS pixels without horizontal overflow. |
| 4.1.3 Status Messages | Went offline with the cached Tasks page open. Chromium exposed the offline message with a `status` role in its accessibility tree. |

Ten targeted axe scans of the integrated V39 app (`9dc42f4`) found zero violations with the suite's WCAG 2.2 A/AA rule selection. The scans covered Organizations, expanded Outgoing webhooks, Metrics, Tasks and cached offline Tasks in both light and dark themes at 1440 × 900 CSS pixels.

### RQ5 — zoom, spacing and screen-reader follow-up

The four study tasks were completed on the V39 package using keyboard controls at Chromium's 200% browser zoom. The device-pixel ratio doubled from 1 to 2 and the content viewport went from 1440 to 720 CSS pixels. The responsive menu opened Metrics and focus landed on its heading. This exercised text resizing and navigation across the selected study process (1.4.4 and 2.4.3).

Tasks, Organizations, expanded Outgoing webhooks and Metrics were also inspected at a nominal 640 CSS-pixel viewport with line height set to 1.5, paragraph spacing to 2 em, letter spacing to 0.12 em and word spacing to 0.16 em. The document and workspace widths matched their available width in all four states. The four study tasks also completed with those overrides applied to newly rendered content throughout the flow (1.4.12). In a 780 × 360 landscape viewport the Metrics scope control could receive keyboard focus (1.3.4).

Orca 46.1 ran with headed Chromium over Linux AT-SPI. Speech Dispatcher captured generated utterances through an isolated audio sink. On the original V39 build, Orca announced the offline status and queue size. When a queued edit became a conflict, the queue size stayed the same and the speech trace lacked a message about the conflict. Resolving the final conflict placed keyboard focus on the document body. The follow-up targets status announcements and focus order (4.1.3 and 2.4.3). [Status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) · [Focus order](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html).

The corrected package (`ada25d0`) kept the status region mounted and included the number of changes needing review. Orca announced that review message as soon as the conflict appeared, before the tester entered the conflict controls. Resolving the last change moved focus to the workspace main landmark. The browser regression also used Enter on both conflict choices, checked focus on the remaining conflict's control, and verified the resulting task values against the API. [Offline accessibility fix](https://github.com/Mouaz7/sprintflow-insight/pull/93).

At 360 CSS pixels, the menu toggle, task creation control, title field, submit control and Move to select were all 44 pixels high and at least 44 pixels wide. The center of each control remained exposed when focused (2.4.11 and 2.5.8). Submitting the task form with an empty title focused the labelled field and exposed Chromium's required-field message. The API still showed zero tasks after the invalid attempt and one after a corrected submission (3.3.1 and 3.3.2). Switching to Swedish updated the visible Tasks heading and the document language to `sv`, and the saved preference was `SV` (3.1.1).

The reporting browser test checked the Cumulative flow figure, its seven data rows in the table alternative and keyboard movement through the chart explorer. It then opened the same report in Swedish at 390 CSS pixels with the dark theme and ran axe. This exercises alternatives and semantic relationships for a populated report (1.1.1 and 1.3.1). [Reporting browser test](../../frontend/e2e/tests/flow.e2e.ts).

The original workspace used the same browser-tab title for Tasks, Metrics and the Swedish Metrics view. The follow-up verified distinct Tasks and Metrics titles and the localized `Mätvärden · SprintFlow` title after switching languages. The offline browser test also checked the title after reloading the cached Tasks view (2.4.2). [Page titles](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html).

The reviewed views are a process sample. The criterion matrix records the coverage for all 55 A and AA criteria. The browser follow-up exercised six cases per engine in Chromium, Firefox and WebKit, with one isolated WebKit rerun. A manual check reproduced a global printable-key shortcut that opened the task dialog from the workspace main landmark (2.1.4). The follow-up on `0362f83` verified in all three engines that users can turn these shortcuts off with the keyboard, keep the setting after reload and re-enable them. Orca announced the checkbox name, role and checked state when reached with Tab. [Accessibility coverage](accessibility-coverage.md) · [W3C evaluation methodology](https://www.w3.org/WAI/test-evaluate/conformance/wcag-em/).

Five further Chromium cases on `0362f83` covered passkeys, two-factor authentication, organization access, import, audit and account export. All nine automated scans from those cases reported zero violations for the selected rules. [Authentication, organization and data management follow-up](accessibility-coverage.md#authentication-organization-and-data-management-follow-up).

The contrast follow-up measured the Project and Language controls on the header and the Custom field filter inside Search. The dark search filter's border-to-dialog ratio rose from 2.02:1 to 3.22:1. Its light-theme ratio was 3.29:1 in the follow-up. Both header select outlines had a 4.71:1 ratio against the header across themes. Chromium, Firefox and WebKit agreed on these ratios. [Control contrast results](accessibility-coverage.md#control-contrast-1411).

Two status changes made by a project member appeared automatically on a second account's board in the baseline. In the follow-up, the owner paused the live project feed with Space and kept the displayed task status while the member moved the task. Resuming with Enter refreshed the board and restored automatic updates (2.2.2). Search and its Keyboard shortcuts command were reached from the same header position on Tasks, Metrics, Flow and Profile. No SUS sessions were run (see Threats to validity). [Automatic updates and shared help](accessibility-coverage.md#automatic-updates-and-shared-help).

A shortened 12-second test session exercised the task editor's expiry path. The session expired without an observed warning. The editor kept the draft after the failed submission, and reloading and signing in again opened an empty editor (2.2.1). [Session timeout results](accessibility-coverage.md#session-timeout-221).

### RQ6 — realtime and CRDT delivery

The local single-instance run delivered all three samples per client in both streams at each load level.

| Concurrent clients | Realtime p95 (ms) | CRDT p95 (ms) |
| ---: | ---: | ---: |
| 10 | 34.70 | 11.67 |
| 50 | 39.30 | 19.37 |
| 100 | 52.14 | 24.51 |
| 250 | 68.99 | 44.10 |
| 500 | 96.97 | 90.36 |

The table uses the in-process broker and one workstation. [Single-instance output](results/realtime-single.json).

The kind comparison used the same application image, HTTP ingress, PostgreSQL and RabbitMQ across both replica counts. At every load level, all subscribers received all three measured project events and all three collaborative updates.

| Clients | Project p95, 1 replica (ms) | Project p95, 2 replicas (ms) | CRDT p95, 1 replica (ms) | CRDT p95, 2 replicas (ms) |
| ---: | ---: | ---: | ---: | ---: |
| 10 | 25.32 | 48.78 | 10.34 | 30.01 |
| 50 | 37.96 | 64.76 | 35.24 | 39.44 |
| 100 | 55.99 | 83.79 | 32.57 | 64.15 |
| 250 | 80.01 | 132.35 | 60.24 | 89.39 |
| 500 | 155.07 | 167.87 | 142.87 | 179.08 |

The second replica maintained complete delivery with higher p95 latency in this run. The test measured fan-out latency in a shared runner, with the two-replica sample first. [One replica](results/realtime-kind-single.json) · [Two replicas](results/realtime-kind-cluster.json) · [CI job](https://github.com/Mouaz7/sprintflow-insight/actions/runs/44964059516/job/137029837723).

## Discussion

Read performance was close across the two measured packages. SQL work rose in the broader runtime and feature bundle. More repeated runs with controlled host load and per-request instrumentation would help attribute that difference. Forecast calibration depended on the throughput process, particularly after changes in work rate. CP-SAT improved more often as the constrained planning fixture grew. The late-task holdout favored the simple base-rate benchmark and supports further calibration work before operational use.

## Threats to validity

The k6 comparison measures two releases and all their changes on one host. The forecast windows overlap and use tracker resolution dates affected by bulk closures. The risk holdout is small and drawn from DATALAB. Solver wall-clock results depend on the host and the fixed timeout. Realtime probes share one account and one project and measure local transport delivery. The replica runs share CPU, PostgreSQL and RabbitMQ, and their fixed execution order may favor the warmer single-replica sample. Perceived usability was not measured. The SUS protocol, facilitator guide and scoring script are ready, but no participant sessions were run, so RQ5 answers only its accessibility part. The accessibility review covers a process sample of views by one evaluator with automated and assistive-technology checks. It is not a full conformance audit with users with disabilities.

## Conclusion

The measured read workload retained a p95 near 18 ms. Model quality varied across workloads, with the clearest improvement observed in constrained sprint planning. Both replica counts delivered every measured event up to 500 clients. Fixed inputs and the evaluation runner make those comparisons repeatable. A SUS study with at least five participants and a full accessibility conformance audit are left as future work.
