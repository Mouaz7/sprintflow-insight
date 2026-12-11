# Dependency and secret review

The dependency check covers all three npm lockfiles and the resolved Maven dependency graph using OSV.
The release gate rejects untreated high/critical findings; lower-severity findings also require review.
Keep the raw report as a CI artifact, and reassess when code or dependency versions change.

The candidate upgrades Spring Boot and applies compatible patch overrides for Jackson, Tomcat, Log4j
and the PostgreSQL driver. Exact versions are pinned in the Maven properties and npm lockfiles.

## Reviewed applicability exceptions

No applicability exceptions are active. `osv-scanner.toml` contains no ignored advisories.

The former Spring 6 exceptions were removed by the Boot 4 upgrade. The development-tooling exception for [GHSA-fc5q-39xc-vjpf](https://github.com/advisories/GHSA-fc5q-39xc-vjpf) (`picomatch` 4.0.7, reviewed 2026-11-18) was removed on 2026-12-11: the advisory was withdrawn on 2026-11-19, so OSV no longer reports it.

`scripts/verification/repository-check.ts` still rejects a picomatch entry without `dev: true` in any of the three lockfiles. The package parses glob patterns, so it stays limited to build and test tooling with repository-owned patterns.

## Secret checks

Gitleaks scans both committed history and the candidate sources. `.env`, uploads, backups, artifacts and
build output remain excluded from Git. No paths, values or test directories are
allowlisted. Browser checks generate disposable passwords at run time.

## Application controls

The control-by-control mapping is in [ASVS coverage](security/asvs.md). Design decisions are recorded as [ADRs](adr/README.md).
