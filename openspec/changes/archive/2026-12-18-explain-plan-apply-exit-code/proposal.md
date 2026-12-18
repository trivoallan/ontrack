## Why

The devex review of 0.13.0 found two gaps in `plan` and `apply` (#396, items 4 and 5). Their text output never says that exit `2` means "changes pending": after `apply`, the agent could not tell it from a failure. And `plan`, run in the directory `init --track` just created, prints `no track found` and offers the public engineering track, as if the track were broken.

## What Changes

- When `plan` or `apply` exits with `2`, its last line on standard error says it is not a failure. The `--json` output keeps its `pending` key and no line.
- In a directory whose `package.json` has an `ontrack` key with `adr`, `plan` and `apply` replace the track offer with a line saying the directory is a track, then the `file:` install and the `plan` to run from a repository next to it.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `plan`: the exit code line, and the output in a track's own directory.
- `apply`: the exit code line, and the output in a track's own directory.

## Impact

- Code: `PLAN_EXIT_NOTE`, `APPLY_EXIT_NOTE` and `noTrackNext` in `src/plan.ts`; `ownTrack` and `namespaceOf` in `src/tracks.ts`; `tryFromNeighbour` in `src/init.ts`, shared with the next step of `init`.
- Docs: the exit code paragraphs of `docs/commands/plan.mdx` and `apply.mdx`.
- Tests: `test/plan.test.ts`, `test/apply.test.ts`.
