## Why

The `Import prompt` requirement of the `review` spec is over 500 characters long, and `openspec validate --strict` flags it. It holds the prompt's two steps, the list of ADRs to import and three warnings to the agent in one block. Other `review` requirements were split the same way in the previous changes.

## What Changes

- The `Import prompt` requirement is removed and its content moves, word for word where possible, into three requirements: the prompt's output and steps, the list of ADRs to import, and the warnings under the steps. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- Its 3 scenarios move under the requirement they test. One scenario is added for the warnings, checked against the text of `src/review.ts`.
- No behaviour changes: the import prompt stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the `Import prompt` requirement is split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/review/spec.md`. No code, test or docs change.
