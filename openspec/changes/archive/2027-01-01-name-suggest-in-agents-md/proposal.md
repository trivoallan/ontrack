---
summary: >-
  The line ontrack writes at the top of AGENTS.md also names `ontrack suggest`, so an agent asked for unrecorded decisions runs it.
---

Issue served: trivoallan/ontrack#426

## Why

The opening line of the `AGENTS.md` block names `review`, `decide` and `check`, and never `suggest`. Asked "What decisions have we made in this repo that nobody ever wrote down?", an agent did its own audit and never ran `ontrack suggest`. It followed the line on the seven other requests of the test (#420 (where the line fails)). With `suggest` named, an agent asked the same question ran it.

## What Changes

- The opening line gains a sentence, before the one on `check`: "When asked which decisions were never recorded, run `npx ontrack suggest` and follow its output." It names the package like the others.
- The tutorial and this repository's `AGENTS.md` show the new line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: the block opening names `suggest`.

## Impact

- `src/instructions.ts` and its tests, `docs/tutorial.mdx`, `AGENTS.md`.
- `ontrack plan` reports `AGENTS.md` as out of date in every repository until it runs `ontrack apply`.
