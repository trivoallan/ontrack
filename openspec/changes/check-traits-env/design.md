# Design

## Context

`ontrack check` runs one shell command per ADR in force and tells it only
`ONTRACK_ADR`, the path of its file (change `check-adr-path-env`). Every
check that depends on a ruling then reads YAML frontmatter on its own.
ontrack-engineering does it line by line, without a YAML parser, and walks
`supersedes:` to find who rules a key now. `resolve()` in
`src/instructions.ts` already computes the ADRs in force and refuses two of
them deciding the same key (E203), but it keeps each traits block as raw
lines and never parses a value.

A second track, written for a client, will need the same answers.

## Goals / Non-Goals

**Goals:**
- A check learns what the repository ruled without parsing an ADR.
- The answer is ontrack's own resolution: same ADRs in force, same keys as
  `instructions`, so a check and `AGENTS.md` cannot disagree.
- It works for a check written in any language.

**Non-Goals:**
- A library or SDK of helpers for writing checks (git, rulesets, message
  format). Deferred until two tracks show what they share.
- Declarative checks in the frontmatter (`file exists`, `contains`): that is
  a policy language, not ontrack's job.
- Changing which ADRs carry a check, or how a command's outcome is read.

## Decisions

**One merged object for the whole repository, not the ADR's own traits.**
Checks read other ADRs' rulings: ADR-0025's check asks what ADR-0006 and
others decided, after supersession. E203 already guarantees that no two ADRs
in force decide the same key, so merging their blocks is well defined and
needs no owner per key. Alternative: only the ADR's own block, which leaves
every cross-ADR check parsing files again.

**JSON in an environment variable.** Every language reads an environment
variable and parses JSON with its standard library, which YAML is not
(Python's standard library has no YAML parser, nor has bash). The traits of a
repository fit easily under Linux's 128 KiB limit for one variable. A
temporary file would work for larger values but needs writing and cleaning up,
and `check` promises to write nothing in the project; nothing needs it yet.

**ontrack parses YAML, with the `yaml` package.** Building JSON means reading
values: scalars, flow and block lists, flow mappings such as
`{ name: github, trigger: tag }` (ADR-0012). Extending ontrack's line reader
to all of that would recreate, inside ontrack, the partial parser this
change removes from the tracks. `yaml` (eemeli/yaml) has no dependency of its
own. Adding it follows ontrack-engineering/ADR-0020: a person approves it
before any install, and the pull request that brings it declares name,
version, source and reason. Alternative kept open: if the dependency is
refused, ontrack documents the subset of YAML a traits block may use and
parses exactly that, and `apply` refuses anything else.

**`{}` when nothing is decided, never an absent variable.** With no decided traits the
variable holds `{}`, so a check never has to tell a missing variable (run by
hand, older ontrack) from a repository that decided nothing.

## Risks / Trade-offs

- [The parse rejects a block that `instructions` accepts today] → parse
  every block during `resolve()`, report it as an error naming the file, the
  same way for `instructions` and `check`, and cover it with a test on every
  ADR ontrack-engineering ships.
- [A check comes to rely on the variable and is run by hand, without
  ontrack] → documented: a check falls back to its own reading, or says it
  must run through `ontrack check`.
- [Secrets in traits end up in every command's environment] → traits are
  committed to the repository already; a value there is public to anyone who
  reads it.

## Migration Plan

Additive. ontrack ships the variable; ontrack-engineering moves its checks to
it in its own change and keeps a minimum ontrack version in its peer range.

## Open Questions

- Approving `yaml` as a runtime dependency (ontrack-engineering/ADR-0020,
  `admission.approver: person`).
- Should `instructions --json` print the same parsed object next to its YAML
  text? Useful, but a separate contract change.
