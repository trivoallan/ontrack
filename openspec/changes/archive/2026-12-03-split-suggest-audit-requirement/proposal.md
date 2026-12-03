## Why

The `Audit prompt` requirement of the `suggest` spec is 2,609 characters long, and `openspec validate --strict` flags it. It holds the prompt's seven steps in one block. The `review` spec's long requirements were split the same way in the previous changes.

## What Changes

- The `Audit prompt` requirement is removed and its content moves, word for word where possible, into requirements that each state one thing: the order of the steps, the fixed text, then one requirement per step, with step 2 split between the sources and an unreadable forge, step 5 split between the number of candidates and what each holds, and step 6 between the new ADR's number and the agreement. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Each of its 7 scenarios moves under the requirement it tests. Six scenarios are added so that every new requirement has one of its own, each checked against the text of `src/suggest.ts`.
- No behaviour changes: the audit prompt stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `suggest`: the `Audit prompt` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/suggest/spec.md`. No code, test or docs change.
