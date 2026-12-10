---
adr: ADR-0036
slug: each-release-commits-its-highlights-and-a-devex-review-when-the-cli-changed
title: Each release commits its highlights, and a devex review when the CLI changed
status: accepted
date: 2026-12-10
authors: [Tristan Rivoallan]
supersedes: [ADR-0035]
check: sh scripts/release-docs.sh
instructions:
  - Before the release pull request is merged, land `docs/releases/v<version>/highlights.md` on the default branch, `<version>` being the one its `package.json` carries, and `docs/releases/v<version>/devex.md` beside it when `src/` or `bin/` changed since the previous tag.
  - In `highlights.md`, write for the consumer what the release brings, what they must do, and every ADR it ships or revises, under a frontmatter `title:` and with no heading of its own; the release workflow puts it at the head of the GitHub release.
  - In `devex.md`, record the adopter journey replayed on an empty repository (install, `npx ontrack decide`, `npx ontrack check`) and what changed since the previous version.
  - Record there the agent journey from a fresh subagent given only the CLI's output, with where it hesitated or went astray; never run it from a session that knows the change.
  - End `devex.md` with a findings section that the maintainer, not the agent, fills in, each finding fixed in a pull request, moved to an issue, or none.
  - Once five versions carry a devex review and none lists a finding fixed before its tag, propose `npx ontrack review` on this ADR.
---

# Each release commits its highlights, and a devex review when the CLI changed

## Status

Accepted

## Context

[ADR-0035](ADR-0035-each-release-commits-its-devex-review-and-highlights.md)
made each release land its highlights and a devex review under
`docs/releases/v<version>/`. A devex review replays the adopter and the agent
journeys through the CLI. A release that changes only the documentation, the
tracks or the tooling leaves those journeys as they were, and its review would
replay the previous one.

What the adopter and the agent meet is what the CLI prints and does: its code
is in `src/` and `bin/`. The test job checks out the whole history with its
tags (`.github/workflows/test.yml:19`), so a check can compare them with the
previous tag.

## Decision

Highlights stay required for every version. The devex review is required only
when `src/` or `bin/` changed since the previous tag. `scripts/release-docs.sh`
checks both, comparing the previous tag with the version's own tag once it
exists, or with `HEAD` before, so the default branch does not fail after a
release.

It rules out a devex review for every release, and a waiver the maintainer
declares, which nothing verifies.

## Consequences

### Positive

- A release that leaves the CLI untouched costs no replay.
- The rule stays checked: no judgement decides whether a review is due.

### Negative

- A change in `src/` with no visible effect, such as a refactor, still asks
  for a review.
- A clone without tags passes the devex part of the check.

### Neutral

- The highlights, their place and their publication on the tag are unchanged
  from ADR-0035.
