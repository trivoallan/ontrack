## Why

A track can be private (a private npm package, a private git repository) while a repository that imports it is public. ontrack copies each ADR whole, Context and Alternatives included, so the track's content is only as private as the most public repository that imports it (trivoallan/ontrack#291). Nothing tells either side.

This change takes lead 2 of the issue: the track and the repository each declare who can read them, and `plan` reports a private track imported into a public repository. It adds no content filter, and leaves lead 1, a writing rule inside the track, to track authors; the docs recommend both.

## What Changes

- A track MAY declare `"visibility": "public"` or `"visibility": "private"` in its `ontrack` key: who can read its ADRs. Any other value, or none, counts as undeclared.
- The importing repository MAY declare the same key in its own `package.json`, `"ontrack": { "visibility": "public" }`: who can read the repository. ontrack never guesses it: `"private": true`, a licence or a git remote say nothing reliable about it, and `plan` stays offline.
- `plan` prints, after a track's other lines, a `visibility:` line when the track is `private` and the repository is `public` or undeclared.
  - `public` repository: the line is a finding, and `plan` exits with `2`.
  - Undeclared repository: the line asks the repository to declare its visibility, and does not change the exit code.
- `apply` writes the same line to stderr, before its other next steps, as a warning: it is the command that copies the ADRs. It does not block the copy, and its standard output and exit code do not change.
- `plan --json` gives each track's `visibility` and the repository's.
- A local ADR records the rule behind this change: ontrack reads what a repository declares about itself, and never guesses it.
- The `ontrack` JSON Schema accepts `visibility`.
- No **BREAKING** change: without a declared `visibility`, nothing changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `tracks`: discovery returns the visibility a track declares, and reads the repository's.
- `plan`: a visibility line per track, and its effect on the exit code.
- `apply`: the visibility line as a warning on stderr.
- `json-output`: the plan document carries both visibilities.

## Impact

- `src/schemas.ts` (`ontrackKey`), `schema/ontrack.schema.json`, `src/tracks.ts`, `src/plan.ts`, `src/apply.ts`, `src/json.ts`, `src/documents.ts`, `schema/plan.schema.json`, their tests.
- `docs/file-formats.md` (the `ontrack` key, and a section on what a private track exposes), `docs/commands.md` (`plan`, `apply`).
- `docs/adr/local/`: one new ADR, recorded with `npx ontrack decide`.
