---
adr: ADR-0035
slug: each-release-commits-its-devex-review-and-highlights
title: Each release commits its devex review and highlights
status: accepted
date: 2026-12-10
authors: [Tristan Rivoallan]
supersedes: [ADR-0034]
check: sh -c 'd="docs/releases/v$(node -p "require(\"./package.json\").version")"; test -f "$d/devex.md" && test -f "$d/highlights.md"'
instructions:
  - Before the release pull request is merged, land `docs/releases/v<version>/devex.md` and `docs/releases/v<version>/highlights.md` on the default branch, `<version>` being the one its `package.json` carries.
  - In `devex.md`, record the adopter journey replayed on an empty repository (install, `npx ontrack decide`, `npx ontrack check`) and what changed since the previous version.
  - Record there the agent journey from a fresh subagent given only the CLI's output, with where it hesitated or went astray; never run it from a session that knows the change.
  - End `devex.md` with a findings section that the maintainer, not the agent, fills in, each finding fixed in a pull request, moved to an issue, or none.
  - Once five versions carry a devex review and none lists a finding fixed before its tag, propose `npx ontrack review` on this ADR.
  - In `highlights.md`, write for the consumer what the release brings, what they must do, and every ADR it ships or revises, under a frontmatter `title:` and with no heading of its own; the release workflow puts it at the head of the GitHub release.
---

# Each release commits its devex review and highlights

## Status

Accepted

## Context

[ADR-0034](ADR-0034-each-release-records-a-devex-review.md) made each release
record a devex review in `docs/devex/v<version>.md`, checked in CI.
[ADR-0012](../ontrack-engineering/ADR-0012-delivery.md) rules
`delivery.release_notes: highlights` and says to write them on the GitHub
release once the tag exists, because release-please rewrites its pull request
and the text written there is lost.

Nothing checks the highlights: v0.11.0 was tagged and published without them.
A file on the default branch is not lost when release-please rewrites its
branch, so it can be checked like the devex review.

A release now has two documents, and may get more: one directory per version
keeps them together.

## Decision

Each version carries `docs/releases/v<version>/devex.md` and
`docs/releases/v<version>/highlights.md`, landed on the default branch before
the release pull request is merged. The check fails the release pull request
until both exist. On the tag, the release workflow writes `highlights.md` at
the head of the GitHub release, above the changelog.

It rules out highlights written by hand on the release after the tag, which
nothing verifies, and one directory per kind of document.

## Consequences

### Positive

- A release cannot be merged without its highlights, and nobody has to edit
  the GitHub release by hand.
- The devex record of 0.11.0 moves to `docs/releases/v0.11.0/devex.md`, and
  its highlights are written there too, so no version is exempted.

### Negative

- The highlights are written before the tag, from the release pull request's
  changelog rather than from the release itself.

### Neutral

- `delivery.release_notes` stays `highlights`: this decision says where and
  when they are written, not whether.
