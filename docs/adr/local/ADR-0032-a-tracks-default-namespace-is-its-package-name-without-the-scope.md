---
adr: ADR-0032
slug: a-tracks-default-namespace-is-its-package-name-without-the-scope
title: A track's default namespace is its package name without the scope
status: accepted
date: 2026-12-06
authors: [Tristan Rivoallan]
supersedes: []
instructions:
  - When documentation or an example installs a track, use as its alias the package name without its scope, `ontrack-` included, such as `ontrack-engineering@npm:@trivoallan/ontrack-engineering`.
  - Do not shorten the alias further, such as dropping `ontrack-`; say that the adopter may still pick another alias.
---

# A track's default namespace is its package name without the scope

## Status

Accepted

## Context

trivoallan/ontrack#301. A track's npm alias is its namespace: the folder of
its ADRs under `docs/adr/`, and the prefix of every reference to them
(`docs/file-formats.md`, "The namespace in effect is the npm alias"). An
alias must be unscoped, so the adopter has to pick one.

The documentation recommends the package name without its scope **and**
without `ontrack-`: `@trivoallan/ontrack-engineering` installs as
`engineering` (`docs/tutorial.mdx:53-54`,
`docs/ontrack-engineering/use-it.md:19-23`). This repository follows that
advice (`package.json:56`, `.github/dependabot.yml:38`,
[ADR-0026](ADR-0026-the-engineering-track-skips-the-cooldown-under-its-new-alias.md)).

A short name such as `engineering` is generic. An adopter who already has,
or later imports, another track of that name hits a conflict, and the rename
of trivoallan/ontrack#206 becomes a step every such adopter must take. The
short name also does not say which package to install: `docs/adr/engineering/`
and `engineering/ADR-0001` name no package.

## Decision

A track's default namespace is its package name without the scope,
`ontrack-` included: `@trivoallan/ontrack-engineering` installs as
`ontrack-engineering`. ontrack's documentation and examples install tracks
that way. The adopter may still pick another alias.

## Consequences

### Positive

- The folder, the ADR references and the dependency name are one name, and
  that name says which package to install.
- Two tracks whose short names clash, such as two `engineering` tracks,
  install side by side without a rename.

### Negative

- The names are longer: `ontrack-engineering/ADR-0006` instead of
  `engineering/ADR-0006`.
- Repositories that followed the former advice have to rename their alias
  to follow this one, or keep the short name by choice.

### Neutral

- Two tracks of the same name under different scopes, such as
  `@a/ontrack-engineering` and `@b/ontrack-engineering`, still collide. That
  is far rarer than two short names clashing, and the adopter renames one of
  them as before.
- ontrack itself does not change: the alias stays the adopter's choice, and
  the `namespace` a track proposes in its `ontrack` key stays a proposal.

## Alternatives Considered

- **The package name without its scope and without `ontrack-`**, the former
  advice. Shorter, but generic: it collides more often and names no package.
- **The full scoped name, flattened**, such as `trivoallan-ontrack-engineering`.
  No collision at all, but every reference grows by the scope, and most
  adopters import one track per name.

## References

- trivoallan/ontrack#301, which proposes this decision.
- trivoallan/ontrack#206, renaming a track's namespace.
- [ADR-0026](ADR-0026-the-engineering-track-skips-the-cooldown-under-its-new-alias.md),
  which names the alias this repository used under the former advice.
