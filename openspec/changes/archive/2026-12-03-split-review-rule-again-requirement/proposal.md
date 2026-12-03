## Why

The `Prompt to rule again` requirement of the `review` spec is 1,806 characters long, and `openspec validate --strict` flags it. It holds the prompt's output, its seven steps and the shared tracking text in one block, with two scenarios for all of it. The `Prompt` and `Supersession prompt` requirements were split the same way in the previous changes.

## What Changes

- The `Prompt to rule again` requirement is removed and its content moves, word for word where possible, into requirements that each state one thing: the prompt's output, the standing ruling, the order of the seven steps, each step, departure reasons, and the tracking text. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Its 2 scenarios move under the requirement they test. Ten scenarios are added so that every new requirement has one of its own, each checked against the text of `src/review.ts`.
- No behaviour changes: the prompt to rule again stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the `Prompt to rule again` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/review/spec.md`. No code, test or docs change.
