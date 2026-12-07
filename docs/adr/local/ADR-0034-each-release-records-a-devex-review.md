---
adr: ADR-0034
slug: each-release-records-a-devex-review
title: Each release records a devex review
status: accepted
date: 2026-12-08
authors: [Tristan Rivoallan]
supersedes: []
check: sh -c 'v=$(node -p "require(\"./package.json\").version"); [ "$v" = 0.10.0 ] || test -f "docs/devex/v$v.md"'
instructions:
  - Before the release pull request is merged, commit `docs/devex/v<version>.md` on its branch, `<version>` being the one its `package.json` carries.
  - In it, record the adopter journey replayed on an empty repository (install, `npx ontrack decide`, `npx ontrack check`) and what changed since the previous version.
  - Record the agent journey from a fresh subagent given only the CLI's output, with where it hesitated or went astray; never run it from a session that knows the change.
  - End with a findings section that the maintainer, not the agent, fills in, each finding fixed in a pull request, moved to an issue, or none.
  - Once five versions carry a record and none lists a finding fixed before its tag, propose `npx ontrack review` on this ADR.
---

# Each release records a devex review

## Status

Accepted

## Context

release-please opens a release pull request (`release-please-config.json:5`)
that the maintainer merges ([ADR-0022](../ontrack-engineering/ADR-0022-review-and-merge.md)),
and the tag publishes to npm
([ADR-0012](../ontrack-engineering/ADR-0012-delivery.md)). Five versions
shipped between 16 November and 6 December 2026, one every four to five
days.

Each pull request is reviewed on its own. Nothing reviews a version as a
whole: an output of `decide` or `review` can drift across several pull
requests, each reasonable alone. ontrack has two users, the adopter and the
agent that reads the CLI's output
([ADR-0029](ADR-0029-ontrack-prints-the-prompt-the-agent-reads-the-repository.md)),
and a review that skips the agent misses half of them.

No incident prompted this decision: it is a prevention, and it is written to
be measured.

## Decision

Each version carries a devex review in `docs/devex/v<version>.md`, committed
on the release pull request's branch before it is merged: the adopter
journey, the agent journey, and the maintainer's findings.

It rules out an instruction with no record, which nothing can verify and
nothing can count.

## Consequences

### Positive

- The CI already runs every ADR's check (`.github/workflows/test.yml:52`):
  the release pull request fails until its record exists, and the default
  branch never does, since the record lands with the version.
- The records are versioned, so the review is measured by counting them.

### Negative

- Each release costs a replay of both journeys.
- The check exempts 0.10.0, the version in force when this was decided.

### Neutral

- After five recorded versions without a finding fixed before its tag, the
  review goes back to a review of this ADR, possibly for an instruction
  alone.
