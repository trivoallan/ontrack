# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-10
- Reviewer: Tristan Rivoallan
- Change: commands-reference-redesign

## In-Force ADR Context Reviewed

- docs/adr/ontrack-engineering/ADR-0008-documentation.md: Starlight site from `docs/`, public audience. This change stays within it.
- docs/adr/ontrack-engineering/ADR-0016-changes.md: the OpenSpec specs are the source of truth. The exact output rules stay there and leave the docs.
- docs/adr/ontrack-engineering/ADR-0028-writing.md: two-minute reading budget per page, and the glossary. The new pages follow both.
- docs/adr/ontrack-engineering/ADR-0007-tests.md: 95 % coverage target. The tests keep their byte-for-byte comparisons, now against fixtures.
- docs/adr/local/ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md: prompts are ontrack's interface with agents. This change makes their text free to change in a minor version.

## Repository-Level ADRs Created

- docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md: the `--json` documents and their schemas are the only output contract. Text output and prompts may change in a minor version.

## Notes

- The check of ADR-0038 fails until the 13 contract pages are removed by this change.
