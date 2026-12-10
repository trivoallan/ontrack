## Why

The agent journey of the 0.12.0 devex review found that step 5 of `decide` and `suggest` never mentions `ONTRACK_TRAITS`, which 0.12.0 hands to each check (local/ADR-0037). The subagent's check read `commitlint.config.js` and hard-coded the scopes the ADR's traits already state, so the two can drift.

## What Changes

- Step 5 of `decide` and `suggest` adds one sentence: a check reads the decided traits from `ONTRACK_TRAITS`, one JSON object, instead of repeating their values or parsing an ADR.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `decide`, `suggest`.

## Impact

- Code: `CHECK_SCOPE` in `src/suggest.ts`, used by `src/decide.ts`.
- Tests: the fixtures `test/fixtures/decide/prompt.txt` and `test/fixtures/suggest/prompt.txt`.
