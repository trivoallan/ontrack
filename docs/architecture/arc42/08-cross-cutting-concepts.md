---
title: Cross-cutting Concepts
---

# Cross-cutting Concepts

## Errors and exit codes

How a module reports an error, and how it becomes an exit code, is in
[Errors and exit codes](08-cross-cutting-concepts-errors.md).

## Read-only by default, check before write

`plan`, `instructions`, `review`, `suggest`, `decide` and `check` write no file.
`apply` and `add` write to a repository, and `init` scaffolds a track.
`apply` separates deciding from doing: all actions are computed and checked
first, then executed. No command opens a network
connection. Specified in
[plan](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/plan/spec.md)
and
[apply](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/apply/spec.md).

## Idempotence of `apply`

`apply` acts on the difference `plan` reports, so once that difference is
empty a new run has nothing to do. The ruling in an ADR the repository already
holds is never overwritten. When its convention moved upstream, the ADR is
`carried`, and only the lines the track owns move, or `revised`, and left for a
person. Specified in
[apply](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/apply/spec.md).

## The managed block of `AGENTS.md`

ontrack owns the lines between `<!-- ontrack:begin -->` and
`<!-- ontrack:end -->` in the root `AGENTS.md`, and nothing outside them.
The block is always regenerated in full from the ADRs under `docs/adr/`,
never edited in place, and the same text is what `ontrack instructions`
prints. Line endings of the surrounding file are kept. Specified in
[agents-file](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/agents-file/spec.md)
and
[instructions](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/instructions/spec.md).

## Files ontrack did not write

ADRs, `package.json` files and `AGENTS.md` are written by other people and
tools. ontrack treats them accordingly:

- JSON it reads is parsed with the zod models of `src/schemas.ts`
  ([ADR-0005](../../adr/ontrack-engineering/ADR-0005-validation.md)).
- Frontmatter is scanned line by line, and what cannot be read is a
  category (`unreadable`, `undetermined`), not an error. Specified in
  [adr-revision](https://github.com/trivoallan/ontrack/blob/main/openspec/specs/adr-revision/spec.md).
- Trait values are copied verbatim and never interpreted.
- A write changes the lines ontrack owns and no other byte of the file.

## Output as a contract

What each command prints is a format that CI jobs and agents rely on. It is
documented in the [commands reference](../../commands.md)
before it changes, and each module that formats output is a pure function
from data to a string (`formatPlan`, `formatApply`, `formatInstructions`,
`formatChecks`, the prompts of `review`, and `formatSuggest`), tested on that string.

## Testing

Tests run with Node's own test runner, on the TypeScript sources, with no
build step. Each module has a test file, and `test/helpers/repository.ts`
builds a throwaway repository on disk for the tests that need one. Commands are
tested through `main` with an `Io` that captures output, so only the test of
the executable starts ontrack as a process. `npm test` fails below
95 % of lines, branches or functions
([ADR-0007](../../adr/ontrack-engineering/ADR-0007-tests.md)).
