---
summary: >-
  A repository can import a track on demand. The ADRs it has not selected are `available`, a lasting state that does not fail CI.
---

Issue served: trivoallan/ontrack#432 (let a repository switch a track to on-demand import)

## Why

Importing a track is all or nothing. A repository that wants none of an ADR keeps a `rejected` copy forever, or `plan` reports the ADR as `new` and exits with `2`. So `rejected` mixes an argued no with "not our subject, or not now".

## What Changes

- An entry for a track's alias under `ontrack.import`, in the repository's `package.json`, makes that track on-demand. Without an entry, a track imports everything, as today.
- An ADR of such a track that the repository holds no copy of is `available`. `plan` counts it, lists it with `--all`, and exits with `0`.
- `apply` never imports an `available` ADR, and `review` does not offer it.
- An ADR the track ships as `accepted` is always imported.
- An ADR the repository holds stays selected, so switching needs no migration.
- An invalid entry, or an alias that is no installed track, is an error that says how to fix it.
- ontrack publishes a schema for the `ontrack` key of a repository.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tracks`: the entry that makes a track on-demand, its errors, and the schema of the repository's key.
- `plan`: the `available` category, its lines and the exit code.
- `apply`: an `available` ADR is left out.
- `review`: an `available` ADR is not to import. The import prompt no longer says that every ADR arrives as `proposed`, which an on-demand track makes false.
- `json-output`: the category in the documents, and the new schema file.

## Impact

- Code: `src/schemas.ts`, `src/tracks.ts`, `src/plan.ts`, `src/instructions.ts` and `src/documents.ts`.
- The published schemas, the documentation and the glossary.
- Out of scope, each in its own issue: the `ontrack add` command (trivoallan/ontrack#433), subscribing to domains (trivoallan/ontrack#434) and required ADRs (trivoallan/ontrack#435).
