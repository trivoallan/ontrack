---
summary: >-
  `plan` stops reporting a rejected ADR that an accepted one requires, once a decision of the repository supersedes the rejected one. `review` already does.
---

Issue served: trivoallan/ontrack#474 (`plan` still reports a rejected ADR that a local ADR supersedes)

## Why

`plan` asks to rule again on a rejected ADR that an accepted one requires. A ruling is frozen, so the maintainer does it in a new ADR that supersedes the rejected one. The line stays all the same, though `review` no longer names the rejected ADR.

## What Changes

- `plan` leaves out a rejected ADR that an `accepted` ADR supersedes, and so does the `rejectedRequired` key of its JSON document.
- A superseding ADR that is only `proposed` changes nothing.

The exit codes and the JSON keys do not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: which rejected ADRs it reports.

## Impact

- `src/instructions.ts` and the tests of `plan`.
- The page on `plan`.
