---
summary: >-
  A repository subscribes to domains of an on-demand track, and receives every ADR of those domains, including those the track ships later.
---

Issue served: trivoallan/ontrack#434 (subscribe a repository to domains of an on-demand track)

## Why

A repository that imports a track on demand selects its ADRs one by one. It cannot say "everything about testing". When the track ships one more ADR on a subject the repository follows, nothing tells it.

## What Changes

- A track ADR names its domain in a new frontmatter key, `domain:`, with a single value of free text.
- The entry of an on-demand track lists domains under `domains`. An absent ADR of a listed domain is `new`, so `apply` imports it.
- The other absent ADRs stay `available`. `plan --all` and the JSON documents give their domain.
- `plan` reports a listed domain that no ADR of the track declares, with those that exist, and exits with `2`.
- Removing a domain from the list removes no copy.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tracks`: the `domains` key of an entry, and its errors.
- `adr-revision`: reading `domain:`.
- `plan`: the selection by domain, the domain on an `available` line, and the line for an unknown domain.
- `apply`: what a subscription imports, and what its removal leaves.
- `json-output`: the domain of an ADR, and the domains of a track.

## Impact

- Code: `src/schemas.ts`, `src/adr-document.ts`, `src/tracks.ts`, `src/plan.ts`, `src/json.ts` and `src/documents.ts`.
- The published schemas, the documentation and the glossary.
- No ADR of ontrack-engineering declares a domain yet. That is a change of its own, in that repository.
- Out of scope, each in its own issue: the `ontrack add` command (trivoallan/ontrack#433) and required ADRs (trivoallan/ontrack#435).
