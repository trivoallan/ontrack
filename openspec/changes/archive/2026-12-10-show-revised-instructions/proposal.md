## Why

When a track revises an ADR, `ontrack plan` prints `revised  ADR-… (revision 1 → 2)` and nothing about the agent instructions the new revision carries. They reach `AGENTS.md` once the repository rules again, so whoever approves that change has to find them in the full text of the ADR (#299).

## What Changes

- Under a `revised` ADR whose `instructions:` lines differ from the track's, `plan` prints each instruction of the repository's copy (`- `), then each of the track's (`+ `), as it already does under an `instructions` ADR.
- `plan --json` carries the same facts: `instructions` is `{ "from", "to" }` for such a `revised` ADR.
- `apply` still writes nothing into a `revised` ADR: the instructions come with the new ruling, not before it.
- Exit codes do not change: a `revised` ADR already gives `2`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the `- ` / `+ ` instructions lines follow a `revised` ADR line too.
- `json-output`: the `instructions` entry is set for a `revised` ADR whose instructions differ.

## Impact

- Code: `src/plan.ts` (the `revised` branch), `src/apply.ts` (only `check` and `instructions` ADRs are synchronized), `src/documents.ts` and the generated `schema/`.
- Docs: `docs/commands/plan-sync-lines.md`, `docs/commands/plan-output.md`, `docs/commands/json-output.md`.
- Tests: `test/plan.test.ts`, `test/apply.test.ts`.
