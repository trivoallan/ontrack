## Why

The `Supersession prompt` requirement of the `review` spec is 2,501 characters long, and `openspec validate --strict` flags it. It holds what the prompt says about the ADR, its six steps, the numbering of the new ADR, how the superseded ADR is marked and the tracking items in one block. The `Prompt` requirement was split the same way in the previous change.

## What Changes

- The `Supersession prompt` requirement is removed and its content moves, word for word where possible, into requirements that each state one thing: the prompt's output, the frozen decision, the order of the six steps, each step, the new ADR's number, how the superseded ADR is marked, and the text it shares with the review prompt. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Each of its 10 scenarios moves under the requirement it tests. Six scenarios are added so that every new requirement has one of its own, each checked against the text of `src/review.ts`.
- No behaviour changes: the supersession prompt stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the `Supersession prompt` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/review/spec.md`. No code, test or docs change.
