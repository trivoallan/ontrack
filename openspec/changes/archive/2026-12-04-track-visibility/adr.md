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
- docs/adr/local/ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md - related: it keeps ontrack from inspecting a repository for its prompts; ADR-0031 extends the idea to the facts its commands rely on

## Repository-Level ADRs Created

- docs/adr/local/ADR-0031-a-repository-declares-its-properties-ontrack-never-guesses-them.md - ontrack reads what a repository declares about itself in the `ontrack` key of its package.json, and never guesses it
