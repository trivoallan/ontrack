## Why

The `Named ADR` requirement of the `review` spec is over 500 characters long, and `openspec validate --strict` flags it. It holds how an argument selects an ADR, the errors when it does not select exactly one, which statuses can be named, and which prompt each one yields, in one block. Other `review` requirements were split the same way in the previous changes.

## What Changes

- The `Named ADR` requirement is removed and its content moves, word for word where possible, into four requirements: how the argument selects ADRs, the one-ADR rule, which ADRs can be named, and which prompt a named ADR yields. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Each of its 10 scenarios moves under the requirement it tests. Every new requirement already has at least one, so none is added.
- No behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the `Named ADR` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/review/spec.md`. No code, test or docs change.
