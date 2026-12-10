## Why

The replay of the agent journey of 0.11.0 found two gaps in the format paragraph that #336 added. With no ADR here, steps 1 and 7 of `decide` and `suggest` still name the repository's rules right after the paragraph that says there are none, and the agent guessed a body (#338). The `<slug>` rule says nothing of accented letters, and the agent guessed `redigee` (#340).

## What Changes

- With no ADR here, step 1 reads AGENTS.md when there is one and the format above, and step 7 writes the ADR "in the format above".
- The format paragraph gives the body: the context, the decision and the alternative it rules out, and its consequences.
- `<slug>` is the title in lowercase, accents dropped, with only the letters a to z, digits and hyphens.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `suggest`, `decide`: the requirements on steps 1 and 7 with no ADR here, and on the format paragraph.

## Impact

- Code: `readRules`, `writeAdr` and `NO_RULES` in `src/suggest.ts`, used by `src/decide.ts`.
- Docs: `docs/commands/suggest.md`, `docs/commands/decide.md`.
- Tests: `test/suggest.test.ts`.
