# ADR Review Manifest

## ADR Review Completed

- Date: 2027-01-02
- Reviewer: Claude, for Tristan Rivoallan
- Change: install-a-track-by-its-scoped-name

## In-Force ADR Context Reviewed

- docs/adr/local/ADR-0005-own-adrs-live-in-docs-adr-local.md - `local` stays reserved, for a scoped package too
- docs/adr/local/ADR-0032-a-tracks-default-namespace-is-its-package-name-without-the-scope.md - the namespace it sets is kept; its instruction to install under an alias is replaced
- docs/adr/local/ADR-0033-the-engineering-track-skips-the-cooldown-under-its-package-name.md - the exception is kept; the name it gives in `.github/dependabot.yml` changes
- docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md - the install commands printed as text may change

## Repository-Level ADRs Created

- docs/adr/local/ADR-0040-a-track-installs-under-its-package-name.md - proposed, supersedes local/ADR-0032
- docs/adr/local/ADR-0041-the-engineering-track-skips-the-cooldown-under-its-scoped-name.md - proposed, supersedes local/ADR-0033
