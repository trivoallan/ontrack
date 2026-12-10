## Why

`decide` always exits with `2`, and `review` and `suggest` do whenever they print a prompt. Nothing in the prompt says so: a fresh agent read `2` as a possible failure, twice (#331, found in the devex review of 0.11.0).

## What Changes

- The prompts of `decide`, `review` and `suggest` end with one line: ontrack exits with `2` after printing the prompt, because there is a prompt to follow, not because it failed. The `--json` prompt carries it too.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decide`, `review`, `suggest`: a requirement on the last line of the prompt.

## Impact

- Code: `EXIT_NOTE` and `withExitNote` in `src/instructions.ts`, used by the three command handlers.
- Docs: the exit code paragraphs of `docs/commands/decide.md`, `review.md` and `suggest.md`.
- Tests: `test/review.test.ts`, `test/suggest.test.ts`.
