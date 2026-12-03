## Why

Ten requirements of the `instructions`, `agents-file` and `json-output` specs are over 500 characters, and `openspec validate --strict` flags them: `Output format` (1,301), `Agent instructions` (949), `ADRs read` (709), `Conflicting traits` (689), `Decided traits` (575) and `Status and supersession` (558) in `instructions`; `apply writes the block` (810) and `Block state` (589) in `agents-file`; `The plan document` (713) and `Published schemas` (522) in `json-output`. Each states several things in one block. The `review`, `suggest` and `decide` specs' long requirements were split the same way in the previous changes.

## What Changes

- Each long requirement is removed and its content moves, word for word where possible, into requirements that each state one thing. OpenSpec cannot move scenarios out of a modified requirement, hence the removals.
- `instructions`: `ADRs read` becomes the files read, the historical layout and an own ADR in both layouts; `Status and supersession` becomes the status, the `supersedes:` entries and superseded ADRs; `Decided traits` becomes when an ADR carries them, the traits block and a value on the `traits:` line; `Conflicting traits` becomes key paths, when two ADRs conflict and how a conflict fails; `Output format` becomes the output contract, the block opening, decided ADR sections, their instructions, the `Not yet decided` list, the listing order and the empty block; `Agent instructions` becomes where instructions are read, their items, no instruction, a value on the `instructions:` line and copying as written.
- `agents-file`: `Block state` becomes the four states and a skipped block; `apply writes the block` becomes the write, the line endings, the report, a skipped block and a second run.
- `json-output`: `The plan document` becomes its keys, the `instructions` entry, the `unresolved` entries and the `pending` flag; `Published schemas` becomes the published files and their derivation from the model.
- Every original scenario moves, unchanged, under the requirement it tests. Ten scenarios are added so that every new requirement has one of its own, each checked against `src/instructions.ts`, `src/revision.ts`, `src/agents.ts`, `src/commands/apply.ts` and `src/commands/plan.ts`.
- The `plan` and `track-catalogue` specs pointed to `instructions`, "Agent instructions" for how instruction items are read; they now point to "Instruction items".
- No behaviour changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: six long requirements are split into requirements that each state one thing.
- `agents-file`: two long requirements are split into requirements that each state one thing.
- `json-output`: two long requirements are split into requirements that each state one thing.

## Impact

- Spec only: `openspec/specs/instructions/spec.md`, `openspec/specs/agents-file/spec.md` and `openspec/specs/json-output/spec.md`, plus the cross-references in `openspec/specs/plan/spec.md` and `openspec/specs/track-catalogue/spec.md`. No code, test or docs change.
