# ADR Review Manifest

## ADR Review Completed

- Date: 2027-01-02
- Reviewer: Claude, for Tristan Rivoallan
- Change: import-a-track-on-demand

## In-Force ADR Context Reviewed

- docs/adr/local/ADR-0031-a-repository-declares-its-properties-ontrack-never-guesses-them.md - the mode is read from the `ontrack` key of the repository's package.json. One departure, which the issue asks for: an invalid entry is an error, not an undeclared value
- docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md - the category is added to the schemas
- docs/adr/ontrack-engineering/ADR-0005-validation.md - the entry is a zod model, and its JSON Schema is derived from it

## Repository-Level ADRs Created

- None: the change applies these decisions to one more property.
