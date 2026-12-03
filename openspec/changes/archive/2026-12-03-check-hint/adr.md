# ADR Review Manifest

## ADR Review Completed

- Date: 2026-12-03
- Reviewer: Tristan Rivoallan
- Change: check-hint

## In-Force ADR Context Reviewed

- docs/adr/engineering/ADR-0006-commits.md - its check lints the commits from base, so a failure found after the push costs a rewritten commit and a force-push
- docs/adr/engineering/ADR-0016-changes.md - the hint goes through an OpenSpec change, as the repository's changes framework requires
- docs/adr/local/ADR-0030-instructions-name-traits-and-follow-the-track.md - an ADR's instructions belong to its track; a hint that holds for every ADR with a check belongs to ontrack's fixed text

## Repository-Level ADRs Created

- None: the change adds one sentence to the fixed text of the block and decides nothing new.
