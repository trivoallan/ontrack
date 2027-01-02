---
summary: >-
  Reviews mark a value taken from the track `recommended`, and ontrack says "repository" everywhere. Each repository's `AGENTS.md` block gets a new heading at the next `apply`.
---

Issue served: trivoallan/ontrack#414

## Why

A review marks a value `adopted` before the person agrees, so nothing is adopted yet. The documentation also says that a repository adopts ontrack, which gives the word two meanings.

ontrack says "project" in its specs and messages where the glossary says "repository". A repository holds one set of decisions, and "project" suggests that it could hold several.

## What Changes

- The review mark `adopted` becomes `recommended`. It applies only when the repository has no practice to read and the value is the one the ADR recommends.
- A value the repository could follow and does not stays `absent`, even when the ADR recommends it.
- The block in `AGENTS.md` opens with `## Repository instructions (ontrack)`. Its begin and end marks do not change, so `apply` replaces the former block in place.
- The specs, the schema descriptions, the prompts and the source say "repository". `E101` keeps "npm project", npm's own term.

No JSON key, error code or exit code changes.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `review`: the mark `recommended` replaces `adopted`, and the prompt says when a value stays `absent`.
- `instructions`: the heading of the block.
- `agents-file`, `apply`, `check`, `cli`, `decide`, `json-output`, `plan`, `suggest`, `tracks`: wording only.

## Impact

- `src/`, the descriptions in `schema/plan.schema.json` and `schema/apply.schema.json`, the tests and the documentation.
- `ontrack plan` reports `AGENTS.md` as out of date in every repository until it runs `ontrack apply`.
