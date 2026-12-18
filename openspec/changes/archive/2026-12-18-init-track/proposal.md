---
summary: >-
  A new command, ontrack init --track, turns a directory into the skeleton of a track: its ontrack key, adr/ and a README, and nothing else.
---

## Why

A new track is being started (a "product" track, after trivoallan/ontrack-engineering#311), and a client track already exists. A track author copies ontrack-engineering by hand today, with no way to tell what ontrack requires from what that track chose for itself (#391).

## What Changes

- `ontrack init --track` writes, in the current directory:
  - `package.json`, created or completed: `ontrack-tracks` in `keywords`, `"ontrack": { "adr": "adr", "namespace": <name without scope> }`, and `adr/` in `files`;
  - an empty `adr/`;
  - a `README.md` with an install snippet and an empty domain table, when there is none.
- It writes no convention, CI, release setup or check binary: a track rules those by importing a track.
- `--name` names the package when `package.json` has none. `--dry-run` writes nothing.
- It refuses a directory that is already a track, or whose name or `package.json` does not fit: `E401` to `E406`.
- `ontrack --json init --track` prints an `init` document.

## Capabilities

### New Capabilities
- `init`: the `ontrack init --track` command.

### Modified Capabilities
- `json-output`: the `init` document and its schema.
- `cli`: the `E4nn` group of error codes.

## Impact

- Code: `src/init.ts`, `src/commands/init.ts`, `src/cli.ts`, `src/documents.ts`, `src/tracks.ts`, and the generated `schema/init.schema.json`.
- Docs: `docs/commands/init.md`, `docs/commands.md`, `docs/commands/json-output.md`, `docs/error-messages.md`, `docs/write-your-own-track.md`, the site's sidebar.
- Tests: `test/init.test.ts`.
