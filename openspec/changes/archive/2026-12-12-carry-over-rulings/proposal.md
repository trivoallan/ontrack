## Why

Each import of a track release asks the repository to rule again on every revised ADR, even when the revision changes no trait key (#373). ontrack-engineering#241 ruled 11 revised ADRs again; 10 kept their status and traits, and the pull request was about 500 lines. At several releases a day, that cost outpaces what a repository, or an agent, can review.

## What Changes

- `plan` reports a revised ADR as `carried` when its copy is `accepted` and the track's copy declares the same trait keys: none added, removed or renamed, at any depth, and at least one. A `carried` ADR gives exit code `2` only when its check or instructions lines differ from the track's.
- `apply` carries the ruling over: it writes the track's `revision:`, check line and instructions lines into the copy. The status, traits, date, authors and text stay as ruled.
- `review` does not ask to rule a `carried` ADR again. It lists them beside the revised ones, and rules one again when named.
- `plan --json` and `apply --json` gain the `carried` category and action.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `adr-revision`: compares the trait keys of a ruled copy and the track's copy.
- `plan`: the `carried` category, its line, its sync lines and its exit code.
- `apply`: the `carried` action.
- `review`: carried-over ADRs are not ruled again unless named, and are listed.
- `json-output`: the `carried` category and action.

## Impact

- Code: `src/revision.ts`, `src/plan.ts`, `src/apply.ts`, `src/review.ts`, `src/commands/review.ts`, `src/documents.ts`, `src/json.ts`, and the generated `schema/`.
- Docs: `docs/commands/{plan.mdx,apply.mdx,review.md,json-output.md}`, `docs/revise-a-convention.md`, `docs/file-formats/status-and-revision.md`, `docs/glossary.md`.
- Tests: `test/{revision,plan,apply,review}.test.ts`.
