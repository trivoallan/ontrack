---
summary: >-
  A review says when a ruling will make its check fail, and the tracking item names that check, so an agent cites the item instead of widening its change.
---

Issue served: trivoallan/ontrack#438

## Why

A ruling can be ahead of the repository, and its check can then fail from the first run. The review proposes a tracking item for that ruling, but nothing relates the item to the failure. `AGENTS.md` tells the agent to fix what `check` reports, so an unrelated change takes on work the item already tracks.

## What Changes

- Before the agreement, every prompt that proposes a ruling asks the agent whether the ADR's check is expected to fail, when the repository does not follow the ruling yet.
- The tracking item names that check.
- The opening line of the `AGENTS.md` block makes one exception to fixing what `check` reports. A failure the change did not cause, covered by an open tracking item, is cited and left to that item.

The statuses, the output and the exit code of `check` do not change. ontrack still makes no network call.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the expected failure of a check is said before the agreement, and the tracking item names the check.
- `instructions`: the line that names the commands holds the exception.

## Impact

- `src/review.ts`, `src/instructions.ts`, their tests and fixtures, the documentation and `AGENTS.md`.
- `ontrack plan` reports `AGENTS.md` as out of date in every repository until it runs `ontrack apply`.
