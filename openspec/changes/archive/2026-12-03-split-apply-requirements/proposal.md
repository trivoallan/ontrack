## Why

Eight requirements of the `apply` spec are over 500 characters, and `openspec validate --strict` flags them: `Output and exit code` (1,412), `Synchronizing instructions` (1,281), `Links to moved files` (930), `Synchronizing checks` (712), `Namespace rename` (654), `Own ADRs migration` (577), `Confirming undetermined ADRs` (552) and `Rulings are never overwritten` (513). Each states several things in one block. The long requirements of the `review`, `suggest` and `decide` specs were split the same way in previous changes.

## What Changes

- The eight requirements are removed and their content moves, word for word where possible, into requirements that each state one thing. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
- `Rulings are never overwritten` named three of the removed requirements; the requirement that takes over that sentence names their successors: `Confirming an undetermined ADR`, `Check line synchronized` and `Instructions lines synchronized`.
- Each of their 37 scenarios moves under the requirement it tests. `Check and instructions synchronized together` tested both the file content and the output: its output part becomes `One synced line for check and instructions`. Nine scenarios are added so that every new requirement has one of its own, each checked against `src/apply.ts`, `src/commands/apply.ts`, `src/plan.ts` and `src/revision.ts`.
- No behaviour changes: `apply` stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `apply`: its eight requirements over 500 characters are split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/apply/spec.md`. No code, test or docs change.
