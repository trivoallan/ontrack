Issue served: trivoallan/ontrack#286.

## Why

Several conventions have a `check:` that the forge only runs after the push: commitlint over the commits from base (ADR-0006), branch prefixes (ADR-0009), an OpenSpec change before the code (ADR-0016). When one fails there, the fix costs more than before the push: a rewritten commit message means a force-push to the pull request branch, and a branch renamed after its first push closes its pull request. `ontrack check` already runs every accepted ADR's check locally, and nothing in the AGENTS.md block tells an agent to run it.

## What Changes

- The opening line of the AGENTS.md block gains a third sentence: "Before pushing, run `npx ontrack check` and fix what it reports." It is qualified like the other two when ontrack is not installed in the project.
- The commands reference, the tutorial and this repository's AGENTS.md show the new line.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `instructions`: the block opening tells the agent to run `ontrack check` before pushing.

## Impact

- `src/instructions.ts`, `test/instructions.test.ts`, `docs/commands.md`, `docs/tutorial.mdx`, `AGENTS.md`.
- Every repository's AGENTS.md block changes on its next `ontrack apply`.
