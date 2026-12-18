## Why

The devex review of 0.13.0 found that, after `init --track`, an agent with no network had nothing to write a track's convention from (#395, items 1, 2, 3, 6 and 7). It borrowed the format of a repository's own ADR from `decide`. It left out `revision:`, so the ADR stayed `undetermined` in the neighbour repository, and `plan` said neither why nor what to run. It did not know a track ships its conventions `proposed`, hard-coded its check instead of reading `ONTRACK_TRAITS`, and had no guidance on naming its trait keys.

## What Changes

- The next step of `init --track` shows the frontmatter of a first convention, then one line per key on what it asks of a track: `status` always `proposed`, `revision` required, one top trait key per domain with empty values, and an optional `check` that reads `ONTRACK_TRAITS`.
- Under an `undetermined` ADR, `plan` and `apply` print a `! ` line naming the copy with no usable revision.
- When the repository's copy is the one, they print on standard error the `apply --confirm <name>` command to run.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `init`: the format of a first convention in the next step.
- `plan`: the cause of an `undetermined` ADR, and the confirm command.
- `apply`: the confirm command in its next step.

## Impact

- Code: `FIRST_CONVENTION` and `initNext` in `src/init.ts`; `undeterminedLines` and `confirmNext` in `src/plan.ts`; the `plan` and `apply` handlers.
- Docs: `docs/commands/init.md`, `docs/commands/plan.mdx`, and the trait keys in `docs/write-your-own-track.md`.
- Tests: `test/init.test.ts`, `test/plan.test.ts`, `test/apply.test.ts`.
