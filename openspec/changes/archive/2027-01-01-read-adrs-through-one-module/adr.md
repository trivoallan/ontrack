# ADR Review Manifest

## ADR Review Completed

- Date: 2027-01-01
- Reviewer: Claude, for Tristan Rivoallan
- Change: read-adrs-through-one-module

## In-Force ADR Context Reviewed

- docs/adr/local/ADR-0030-instructions-name-traits-and-follow-the-track.md - the traits block is still copied verbatim
- docs/adr/local/ADR-0037-ontrack-hands-the-decided-traits-to-each-check.md - the YAML parser is already a dependency, and the values of a check do not change
- docs/adr/local/ADR-0038-only-the-json-output-is-a-contract.md - the message of `E210` may be reworded, its code stays

## Repository-Level ADRs Created

- None: the change applies ADR-0037's reading of the traits to every command.
