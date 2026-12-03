## Why

The `New ADRs` requirement of the `review` spec is over 500 characters long, and `openspec validate --strict` flags it: it is the last requirement of the spec to be. It holds what a new ADR is and how it is found, that new ADRs come before everything else, and that a named ADR is never a new one, in one block. The other `review` requirements were split the same way in the previous changes.

## What Changes

- The `New ADRs` requirement is removed and its content moves, word for word where possible, into three requirements: how new ADRs are found, that they are imported first, and that an argument does not name them. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Each of its 5 scenarios moves under the requirement it tests. Every new requirement already has at least one, so none is added.
- No behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the `New ADRs` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/review/spec.md`. No code, test or docs change.
