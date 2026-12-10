## Why

The prompts said `npx ontrack` where the project installs ontrack, while the instructions block always says `npx -p @trivoallan/ontrack ontrack`. #348 explained the difference in the block; the maintainer ruled that an agent should meet one form only (#344).

## What Changes

- Every command ontrack prints, in prompts, next steps, errors and the instructions block, names the package, installed or not. The ontrack repository itself keeps `npx ontrack`, to run its own bin.
- The sentence #348 added to the block is removed.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: the requirement on the short form is removed.
- `cli`: a requirement on the canonical command form.

## Impact

- Code: `qualify` in `src/instructions.ts`, used everywhere `qualifyAlways` was.
- Docs: `docs/commands.md`, `docs/commands/instructions-output.md`, `docs/tutorial.mdx`.
- Tests: apply, decide, review, suggest, instructions.
