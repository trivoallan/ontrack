## Why

The agent journey of the 0.11.0 devex review found that step 5 of `decide` and `suggest` asks for a check without saying what to do when the repository already fails it (#356). The subagent exempted the history by pinning the hash of the first commit: a check that passes only because nothing follows that commit, tied to one clone's history.

## What Changes

- Step 5 of `decide` and `suggest` adds one sentence: a check verifies the decision from now on; when files or history the repository already holds would fail it, the agent says so with the proposal and lets the user fix them, narrow the check, or record none, and never pins a commit hash in it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decide`, `suggest`.

## Impact

- Code: `CHECK_SCOPE` in `src/suggest.ts`, used by `src/decide.ts`.
- Docs: `docs/commands/decide.md`, `docs/commands/suggest.md`.
- Tests: suggest.
