---
summary: >-
  When a ruling is carried over, `plan` and `apply` print what the track says changed, and `apply` names the command that rules again. The ruling and the exit codes stay as they are.
---

Issue served: trivoallan/ontrack#444 (say what a carried-over revision changed)

## Why

`plan` and `apply` print only the revision numbers of a ruling they carry over. After `apply`, the copy has the new revision and the old text, so nothing in the repository says that the recommendation moved.

## What Changes

- `plan` prints, under a `carried` ADR, the track's item for each revision after the repository's.
- `apply` prints the same lines when it carries the ruling over.
- `apply` names on standard error the command that rules the ADR again.
- A revision without an item is reported as one the track does not describe.
- `--json` holds the items in a new key, `changes`, on each ADR of a track.

The exit codes do not change.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the lines under a `carried` ADR.
- `apply`: the same lines, and the command that rules again.
- `json-output`: the key `changes`.

## Impact

- The `plan`, `apply` and JSON modules under `src/`, two published schemas, the tests and a fixture.
- The documentation pages on both commands, the JSON output and the revisions.
