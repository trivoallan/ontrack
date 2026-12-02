# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-02
- Reviewer: Claude, for Tristan Rivoallan
- Change: adr-agent-instructions

## In-Force ADR Context Reviewed

- docs/adr/engineering/ADR-0001-record-architecture-decisions.md - a trait is read without interpretation; the reason instructions are never templated.
- docs/adr/local/ADR-0027-a-track-ships-conventions.md - "instructions" is the term for what coding agents read; the new key uses it.
- docs/adr/local/ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md - ontrack leaves judgement to the agent; resolving a trait key named in an instruction is such work.
- docs/adr/local/ADR-0025-a-ruled-adr-follows-the-files-it-references.md - the frozen body of a ruled ADR, with its one exception for moved references. Synchronizing instructions changes frontmatter lines the track owns, never the body, as synchronizing checks already does.
- docs/adr/local/ADR-0005-own-adrs-live-in-docs-adr-local.md - instructions are read from every namespace, own ADRs included.

## Repository-Level ADRs Created

- docs/adr/local/ADR-0030-instructions-name-traits-and-follow-the-track.md - instructions are copied verbatim and name trait keys, never templated; the track owns them like `check:`.

## Notes

The decision rests on the blind measurement posted on trivoallan/ontrack#252.
