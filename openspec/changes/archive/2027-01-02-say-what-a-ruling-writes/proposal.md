---
summary: >-
  The review prompts name the two statuses of a ruling, say where its reasons go, and say that apply keeps it. A failing check says on standard error that its exit code 2 is a failure.
---

Issue served: trivoallan/ontrack#402 (make the review and check texts explicit)

## Why

An agent replayed the review with the prompts alone, for the devex review of 0.13.0. It guessed the status to write, made up a heading for its reason, and feared that `apply` would overwrite the ruling. It could not tell a failed check from a printed prompt: both exit with `2`.

## What Changes

- The prompts that rule name `accepted` and `rejected`, and when each applies.
- They say where the reasons go: at the end of the ADR's Decision section, without a new heading.
- The review prompts say that editing the ADR's file is how a ruling is recorded, and that `apply` keeps it. They name the two lines that follow the track instead.
- When a check fails, the last line of `check` on standard error says that this `2` is a failure.

No exit code, JSON key or error code changes, nor the standard output of `check`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the statuses, the place of the reasons, and what becomes of an edited copy.
- `check`: a last line on standard error when a check failed.

## Impact

- `src/review.ts`, `src/check.ts`, `src/commands/check.ts`, their tests and the review fixtures.
- The pages on the exit codes, on `check`, on `plan` and on the review.
