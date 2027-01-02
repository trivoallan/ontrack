---
summary: >-
  In a track not imported on demand, `add` and the prompts say that `apply` would import its other ADRs too, and how to leave them out.
---

Issue served: trivoallan/ontrack#477 (a single `add` leads to an `apply` that imports the whole track)

## Why

A repository picks one ADR with `add`, then rules on it. The `review` prompt ends with `apply`, which imports the rest of the track: 32 ADRs with ontrack-engineering. No output said so, nor how to import on demand.

## What Changes

- After an import, `add` says how many other ADRs `apply` would import, and gives the `package.json` entry that leaves them out.
- The prompts of `review`, `decide` and `suggest` have the agent tell the user before it runs `apply`. The prompt to import does not change.
- Nothing changes on demand, or when nothing else would come.

Importing everything stays the default. No exit code and no JSON key changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `add`: the note before the next step.
- `review`, `decide`, `suggest`: the reminder after the steps.

## Impact

- `src/import-note.ts`, `src/plan.ts`, the four commands, and their tests.
- The pages of these commands and the one on on-demand import.
