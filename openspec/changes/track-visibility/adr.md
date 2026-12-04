# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-04
- Reviewer: Tristan Rivoallan
- Change: track-visibility

## In-Force ADR Context Reviewed

- docs/adr/engineering/ADR-0003-architecture.md - monolithic: the check lives in `plan`, no new component
- docs/adr/engineering/ADR-0005-validation.md - the new key is modelled with zod and published as JSON Schema, like `ontrackKey`
- docs/adr/engineering/ADR-0016-changes.md - the feature goes through an OpenSpec change
- docs/adr/engineering/ADR-0007-tests.md - each scenario gets a test

## Repository-Level ADRs Created

- To be created during implementation (task 4.1), with `npx ontrack decide`: docs/adr/local/ADR-NNNN - ontrack reads what a repository declares about itself, and never guesses it.
