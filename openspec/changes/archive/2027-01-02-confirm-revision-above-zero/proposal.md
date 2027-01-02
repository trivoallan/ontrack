---
summary: >-
  `apply --confirm` refuses an ADR whose track copy has no revision above 0, as `plan` already says. Nothing changes for an ADR the track ships at revision 1 or more.
---

Issue served: trivoallan/ontrack#418

## Why

When a track ships an ADR with `revision: 0`, `plan` says that its copy has no usable revision. `apply --confirm` announces a confirmation all the same, and writes `revision: 0`. The ADR stays `undetermined`, so each run repeats the same announcement.

## What Changes

- `--confirm all` skips an ADR whose upstream revision is not above 0, and writes nothing in it.
- `--confirm <name>` on such an ADR fails with `E205` before anything is written.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `apply`: the three requirements on `--confirm` ask for an upstream revision above 0.

## Impact

- `src/plan.ts` holds the one definition of an ADR that can be confirmed, and `src/apply.ts` uses it.
- A script that names such an ADR in `--confirm` now gets exit code 1.
