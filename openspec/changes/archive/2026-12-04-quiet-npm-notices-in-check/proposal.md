## Why

On npm 12, every `npx` call writes `npm notice run …` lines on stderr. A check written as `npx --no-install <bin>`, as the tracks ship them, prints those lines under its `fail` line, before the one line that says what failed (trivoallan/ontrack#262). An agent reading the output has to skip them, and they add up with each failed check.

## What Changes

- `check` runs each command with `npm_config_loglevel=warn`, unless the caller's environment already sets `npm_config_loglevel`. npm then prints no notice; its warnings and errors still show, and a caller who wants the notices sets the variable.
- Lines starting with `npm notice` are not filtered out: a check may print one on purpose, and the variable reaches the cause.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `check`: the environment of a command holds `npm_config_loglevel`.

## Impact

- `src/check.ts`, `test/check.test.ts`, `docs/commands.md` (the `check` section), `openspec/specs/check/spec.md`.
