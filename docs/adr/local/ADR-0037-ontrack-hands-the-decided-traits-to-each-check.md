---
adr: ADR-0037
slug: ontrack-hands-the-decided-traits-to-each-check
title: ontrack hands the decided traits to each check
status: accepted
date: 2026-12-10
authors: [Tristan Rivoallan]
supersedes: []
---

# ontrack hands the decided traits to each check

## Status

Accepted

## Context

A track's check needs the repository's rulings. Until now ontrack gave a
command only the path of its ADR (`ONTRACK_ADR`), and each track parsed
frontmatter itself: ontrack-engineering carries a partial YAML reader and
walks `supersedes:` by hand to find who rules a key now. A second track,
written for a client, is starting and would copy that work, possibly in
another language. ontrack already resolves which ADRs are in force and
refuses two of them deciding one key (E203); it is the only program whose
reading counts.

## Decision

`ontrack check` passes each command `ONTRACK_TRAITS`, a JSON object merging
the decided traits of every ADR in force, as `instructions` reads them.
ontrack parses trait values as YAML to build it. The contract between ontrack
and a track's checks is this environment, not a library: a check may be
written in any language, and ontrack ships no helper for writing checks until
two tracks show what they share.

## Consequences

### Positive

- A track's check stops reading ADR files and following supersession; it
  cannot disagree with `AGENTS.md`.
- A track written in Python, Go or shell gets the same answer as one written
  in TypeScript.

### Negative

- ontrack takes a runtime dependency on a YAML parser, and a traits block that
  is not valid YAML now stops `check`.
- Checks that rely on the variable must run through `ontrack check`, or keep
  a fallback for a run by hand.

### Neutral

- `ONTRACK_ADR` stays: a check still names its own file in its messages.

## Alternatives Considered

### A helper library (`@trivoallan/ontrack/check`)

Comfortable for TypeScript tracks, useless for the others, and it ties every
track to an ontrack version. Deferred, not refused.

### Only the ADR's own traits

Leaves every check that reads another ADR's ruling parsing files again.

### Declarative checks in the frontmatter

A policy language is a product of its own; ontrack runs commands and judges
nothing itself.

### A documented YAML subset parsed by ontrack's own reader

Avoids the dependency, but moves the partial parser from the tracks into
ontrack and forces `apply` to police the subset. Kept as the fallback if the
dependency is refused.

## References

- OpenSpec change `check-traits-env`.
- Change `check-adr-path-env`, which introduced `ONTRACK_ADR`.
- ontrack-engineering/ADR-0020, adding a dependency.
