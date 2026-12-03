## Why

Six requirements of the `plan` spec are over 500 characters long, and `openspec validate --strict` flags them: `Output format` (1,863), `Classification` (1,732), `Namespace rename` (878), `Full listing` (793), `Unresolved supersedes entries` (628) and `Own ADRs migration` (540). Each holds several rules in one block. The long requirements of `review`, `suggest` and `decide` were split the same way in the previous changes.

## What Changes

- The six requirements are removed and their content moves, word for word where possible, into 34 requirements that each state one thing. OpenSpec cannot move scenarios out of a modified requirement, hence the removal.
  - `Classification` becomes the categories, those of an up-to-date copy, the check line, the instructions lines, the removed ADRs, the own ADRs that are ignored and the own ADRs in a historical layout.
  - `Output format` becomes the order of the steps, then one requirement per step (the title of an ADR line and the check and instructions lines under it apart), the output without a track and the `AGENTS.md` lines.
  - `Full listing` becomes the option, the unchanged ADR lines, the status column, the lines it leaves alone and the trailing spaces.
  - `Own ADRs migration` becomes the migration, its place without a track, its exit code and its place under `--all`.
  - `Namespace rename` becomes when a rename is reported, the classification against the orphan folder, the flat-layout migration it prevents, its exit code and the ambiguous folders.
  - `Unresolved supersedes entries` becomes which entries are reported, what an entry designates and the lines printed.
- Each of their 43 scenarios moves under the requirement it tests; `Alias changed` is split between the rename and its exit code. Ten scenarios are added so that every new requirement has one of its own, each checked against the text of `src/plan.ts`, `src/instructions.ts` and `src/commands/plan.ts`.
- No behaviour changes: `ontrack plan` stays as it is.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the six requirements over 500 characters are split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/plan/spec.md`. No code, test or docs change.
