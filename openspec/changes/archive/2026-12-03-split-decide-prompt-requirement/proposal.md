## Why

The `Decision prompt` requirement of the `decide` spec is 2,021 characters long, and `openspec validate --strict` flags it. It holds the prompt's seven steps and its fixed text in one block. The long requirements of `review` and `suggest` were split the same way in the previous changes.

## What Changes

- The `Decision prompt` requirement is removed and its content moves, word for word where possible, into requirements that each state one thing: the order of the steps, the fixed text, and one requirement per step. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Each of its 5 scenarios moves under the requirement it tests. Five scenarios are added so that every new requirement has one of its own, each checked against the text of `src/decide.ts`.
- No behaviour changes: the decision prompt stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decide`: the `Decision prompt` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/decide/spec.md`. No code, test or docs change.
