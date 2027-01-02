---
summary: >-
  `ontrack add <alias> <ADR>` imports one ADR of a track. A repository can adopt a convention, pass its check, then widen.
---

Issue served: trivoallan/ontrack#433 (import one ADR of a track with `ontrack add`)

## Why

A repository can import a track on demand. To select one ADR, it must today find the file in `node_modules`, copy it by hand, then run `apply`.

## What Changes

- `ontrack add <alias> <ADR>` copies one ADR as `apply` would, and updates the instructions block. It does nothing else that `apply` would do.
- It takes the forms of name `review` takes, and suggests the closest ADRs of the track.
- It also works on a track that imports everything: one `new` ADR comes ahead of the others.
- An ADR the repository already holds is left as it is, whatever its status.
- It exits with `0` once the ADR and the block are in place, whatever `plan` reports on other ADRs.
- It stops while a folder rename is pending for the track. Creating the new folder would hide the rename, and leave the rulings behind.
- `--json` prints a document with its own schema.

## Capabilities

### New Capabilities

- `add`: the command, what it writes, its names, its errors and its exit code.

### Modified Capabilities

- `cli`: the help lists `add`, and the codes `E5nn` are for what `add` is asked.
- `json-output`: the `add` document and its schema file.

## Impact

- Code: `src/add.ts` and `src/commands/add.ts` are new. `src/names.ts` takes the name rules out of `src/review.ts`, for both commands.
- The commands reference, the error messages, and the pages that say only `apply` and `init` write.
- Out of scope, each in its own issue: subscribing to domains (trivoallan/ontrack#434) and required ADRs (trivoallan/ontrack#435).
