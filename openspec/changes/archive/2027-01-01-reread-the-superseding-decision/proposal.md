---
summary: >-
  When a track revises an ADR that a local decision supersedes, `plan` and `review` name that decision. The user keeps or changes it.
---

Issue served: trivoallan/ontrack#436

## Why

A repository supersedes a track's ADR with a local decision, then the track revises the convention. `review` asks to rule the superseded copy again. That copy is no longer in force, so the ruling never reaches `AGENTS.md`. Nothing names the local decision the revision may concern.

## What Changes

- `plan` names the decision in force that supersedes each revised ADR, in text and under a new JSON key `reread`.
- `review` prints a prompt to re-read that decision against the revision. It asks for no new ruling on the superseded copy.
- The user keeps the decision, or changes it with a new one. Either way the copy then takes the track's revision, and nothing stays pending.
- `apply` says in its next step that a decision is to re-read, and counts it under `next.reread`.
- `next.revised` no longer counts a superseded ADR, since it is not ruled again.

The `review` spec asked to rule a revised ADR again "whether or not it is superseded". No archived proposal or design gives a reason. The phrase first appears when a requirement was split, and describes what the code did.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the prompt to re-read a decision, and when it is printed.
- `plan`: the lines that name the decisions to re-read.
- `apply`: the next step for a superseded revised ADR.
- `json-output`: `reread` in the `plan` document, in `next`, and as a `kind` of `review`.

## Impact

- Code: `src/review.ts`, `src/instructions.ts`, `src/documents.ts`, and the commands `plan`, `review` and `apply`.
- The published schemas of `plan`, `apply` and `review`, and the documentation.
- A revised ADR that nothing supersedes behaves as before.
