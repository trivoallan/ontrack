# ADR Review Manifest

## ADR Review Completed

- Date: 2027-01-02
- Reviewer: Claude, for Tristan Rivoallan
- Change: subscribe-to-domains

## In-Force ADR Context Reviewed

- docs/adr/local/ADR-0031-a-repository-declares-its-properties-ontrack-never-guesses-them.md - the subscription is read from the `ontrack` key of the repository's package.json, and a domain no ADR declares is reported, never matched to a close one
- docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md - the domains are added to the documents and their schemas
- docs/adr/ontrack-engineering/ADR-0005-validation.md - `domains` and `domain` are in the zod models, and the JSON Schemas are derived from them

## Repository-Level ADRs Created

- None: the change applies these decisions to one more property.
