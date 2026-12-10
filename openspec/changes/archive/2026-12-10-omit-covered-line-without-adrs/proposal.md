## Why

On a repository with no ADR and no track, the `decide` and `suggest` prompts print "A decision one of them covers is already recorded, or awaits a ruling" right after saying that there is no ADR, here or to import. A fresh agent read it as a contradiction (#330, found in the devex review of 0.11.0).

## What Changes

- When the repository holds no ADR and its tracks would import none, the line on decisions already covered is left out of both prompts.
- When one list has an entry, the line stays.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `suggest`: the line after the lists is left out when both are empty. `decide` takes the lists and that line from `suggest`, with the same text.

## Impact

- Code: `adrLists` in `src/suggest.ts`, shared by both prompts.
- Docs: `docs/commands/suggest.md`.
- Tests: `test/suggest.test.ts`, `test/decide.test.ts`.
