---
adr: ADR-0040
slug: a-track-installs-under-its-package-name
title: A track installs under its package name
status: proposed
date: 2027-01-02
authors: [Tristan Rivoallan]
summary: >-
  A track installs under its package name, scope included, so that Dependabot can update it. Its namespace is that name without the scope, and an npm alias is only for a name clash.
supersedes: [ADR-0032]
instructions:
  - When documentation or an example installs a track, install it under its package name, scope included, such as `npm i -D @trivoallan/ontrack-engineering`.
  - Show an npm alias only for a track whose namespace would be `local` or the one of another track. Prefix the alias with the author's name, such as `acme-platform`.
---

# A track installs under its package name

## Status

Proposed

## Context

[ADR-0032, a track's default namespace](ADR-0032-a-tracks-default-namespace-is-its-package-name-without-the-scope.md)
installs a track under an npm alias: its package name without the scope.
ontrack refused the scoped name itself, so every adopter needed the alias.

Dependabot cannot update a dependency installed that way. It looks the alias
up on the registry as if it were the package name, and its run fails
([ontrack#447, a track under its scoped name](https://github.com/trivoallan/ontrack/issues/447)).
A repository that relies on it misses new and revised conventions.

## Decision

A track installs under its package name, scope included. Its namespace is
still that name without the scope. `@trivoallan/ontrack-engineering` thus has
the namespace `ontrack-engineering`.

An npm alias sets another namespace. It is for a name ontrack refuses: the
namespace of another track, or `local`.

## Consequences

### Positive

- Dependabot can update a track.
- The install command is the one npm shows for any package.
- Going from the default alias to the scoped name changes no folder, no
  ruling and no reference.

### Negative

- A track installed under an alias still gets no Dependabot update.

### Neutral

- The `namespace` a track declares stays a proposal, which rules nothing.

## Alternatives Considered

- **Keep the alias until Dependabot supports it.** Nothing says when, and
  updates are missed until then.
- **Put the scope in the namespace**, as `trivoallan-ontrack-engineering`. No
  two tracks would clash, but every folder and reference would change.

## References

- [ADR-0032, a track's default namespace](ADR-0032-a-tracks-default-namespace-is-its-package-name-without-the-scope.md),
  which this record supersedes.
- [ADR-0041, the cooldown under the scoped name](ADR-0041-the-engineering-track-skips-the-cooldown-under-its-scoped-name.md),
  which follows from it.
