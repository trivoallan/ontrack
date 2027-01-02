---
summary: >-
  At the end of a review in a repository with no practice to read, the agent proposes tracking items for the foundations only, then asks before proposing the others. A repository with a practice sees no change.
---

Issue served: trivoallan/ontrack#431 (propose tracking items for the foundations first)

## Why

In a new repository, every ruling is ahead of the code. The trial recorded in trivoallan/ontrack#254 (rule a new repository from recommendations) ended with 34 proposed items, and 33 became issues on day one.

## What Changes

- On a repository with no practice to read, the sequence prompt asks for the items of the foundations first.
- The agent then says how many rulings are left, and proposes their items only if the user asks.
- Every ruling left without an item is listed in the reply.

The search for existing items, the title format and the other prompts keep their text. No JSON key, error code or exit code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the tracking items of a repository with no practice to read, proposed in two rounds.

## Impact

- `src/review.ts`, its tests and the `sequence` fixture.
- The glossary and the pages on the review.
