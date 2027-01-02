---
summary: >-
  `plan` says what an `available` ADR asks of the repository: nothing. The help of `apply` says that it leaves those ADRs out.
---

Issue served: trivoallan/ontrack#471 (nothing tells an agent what `available` means)

## Why

In a repository that imports a track on demand, `plan` counts the `available` ADRs and says nothing more. An agent guessed the rest, and guessed wrong. One told the maintainer that `apply` would import them all. Another drafted a tracking item for a convention the maintainer only wanted to postpone.

## What Changes

- Under the first summary line that counts `available` ADRs, `plan` prints one line: they ask for nothing, `apply` leaves them out, and `ontrack add` imports one.
- `apply` prints it too when it has nothing to apply, since it then prints what `plan` does.
- The help of `apply` says that it imports only the selected ADRs of a track imported on demand.

No JSON key and no exit code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the line on the available ADRs, and its place in the output.
- `apply`: its help, and what remains after a run.

## Impact

- `src/plan.ts`, the `plan` and `apply` commands, and their tests.
- The page of `plan`, and the one on on-demand import. The page of `apply` already says that it leaves these ADRs out.
