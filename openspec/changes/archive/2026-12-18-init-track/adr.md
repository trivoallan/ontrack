# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-18
- Reviewer: Tristan Rivoallan
- Change: init-track

## In-Force ADR Context Reviewed

- docs/adr/local/ADR-0022-a-package-of-questions-is-called-a-track.md - the skeleton adds the `ontrack-tracks` keyword
- docs/adr/local/ADR-0027-a-track-ships-conventions.md - `adr/` holds conventions; none is written for the author
- docs/adr/local/ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md - no judgement is handed to an agent, so the command writes files
- docs/adr/local/ADR-0031-a-repository-declares-its-properties-ontrack-never-guesses-them.md - existing `ontrack` keys are kept; the name comes from `package.json`, `--name` or the directory, never a remote
- docs/adr/local/ADR-0032-a-tracks-default-namespace-is-its-package-name-without-the-scope.md - the namespace and the README's install snippet
- docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md - the `init` document has a schema; the text lines are not a contract
- docs/adr/ontrack-engineering/ADR-0005-validation.md - the document keeps a zod model and a generated schema

## Repository-Level ADRs Created

- None: the change adds a command within those decisions.
