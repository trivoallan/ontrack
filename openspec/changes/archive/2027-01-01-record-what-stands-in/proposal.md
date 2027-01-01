---
summary: >-
  When a review rejects a convention and something stands in for it, the agent proposes to record it as a local decision, so it reaches AGENTS.md.
---

Issue served: trivoallan/ontrack#437

## Why

A rejected ADR says what stands in for the convention, but only in its own text. The instructions block holds the decided and the `proposed` ADRs. A coding agent therefore never learns what replaces a rejected one.

## What Changes

- When a ruling is `rejected` and something stands in for the convention, the prompt asks the agent to present a local decision with the ruling. It gives its traits, and a check when one can verify it.
- The user answers on each separately: they can agree to the rejection and decline the local decision.
- Once agreed, the local decision is written with the sentences `ontrack decide` prints, and the rejected ADR refers to it.
- When an ADR already decides what stands in, the agent names it and proposes no second one.
- When nothing stands in for the convention, no local decision is proposed.
- The same text is in the prompt to rule a revised ADR again.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: a rejection comes with a proposed local decision when something stands in for the convention.

## Impact

- `src/review.ts`, its tests and its fixtures. The sentences shared with `suggest` and `decide` move to `src/new-adr.ts`; the prompts of both are unchanged.
- The pages that describe a review or a rejection.
