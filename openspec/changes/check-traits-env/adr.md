# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-10
- Reviewer: Claude, for Tristan Rivoallan
- Change: check-traits-env

## In-Force ADR Context Reviewed

- docs/adr/ontrack-engineering/ADR-0005-validation.md - zod at boundaries: `ONTRACK_TRAITS` is built from data ontrack already validates
- docs/adr/ontrack-engineering/ADR-0020-adding-dependencies.md - `yaml` needs a person's approval before install
- docs/adr/local/ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md - ontrack judges nothing; the check still does
- docs/adr/local/ADR-0031-a-repository-declares-its-properties-ontrack-never-guesses-them.md - traits stay what the repository declared

## Repository-Level ADRs Created

- docs/adr/local/ADR-0037-ontrack-hands-the-decided-traits-to-each-check.md, `proposed` until Tristan rules it: the contract with a track's checks is the environment, not a library.
