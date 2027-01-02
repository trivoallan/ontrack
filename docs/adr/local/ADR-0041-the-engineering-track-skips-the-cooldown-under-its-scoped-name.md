---
adr: ADR-0041
slug: the-engineering-track-skips-the-cooldown-under-its-scoped-name
title: The engineering track skips the cooldown under its scoped name
status: accepted
date: 2027-01-02
authors: [Tristan Rivoallan]
summary: >-
  The engineering track still skips the three-day cooldown, and the Dependabot configuration names it by its scoped name. The repository no longer installs it under an alias.
supersedes: [ADR-0033, ontrack-engineering/ADR-0018, ontrack-engineering/ADR-0020]
check: npx --no-install ontrack-engineering-check ADR-0018
traits:
  dependencies:
    updater: dependabot
    automerge: patch
  admission:
    approver: person
    install_scripts: ignored
---

# The engineering track skips the cooldown under its scoped name

## Status

Accepted

## Context

[ADR-0033, the cooldown under the package name](ADR-0033-the-engineering-track-skips-the-cooldown-under-its-package-name.md)
exempts the engineering track from the three-day cooldown of
[ADR-0018, dependencies](../ontrack-engineering/ADR-0018-dependencies.md) and
[ADR-0020, adding a dependency](../ontrack-engineering/ADR-0020-adding-dependencies.md).
Its decision names the alias `ontrack-engineering` in
`.github/dependabot.yml`, and asks for a new ADR when that name changes.

[ADR-0040, a track installs under its package name](ADR-0040-a-track-installs-under-its-package-name.md)
drops the alias.

## Decision

Rule 2 of ADR-0018 and rule 2 of ADR-0020 apply to every dependency except
the engineering track. It is delayed neither when proposed nor when
installed, and both files give the same name:

- `.github/dependabot.yml`: the root npm entry lists
  `@trivoallan/ontrack-engineering` under `cooldown.exclude`;
- `.npmrc`: `min-release-age-exclude[]=@trivoallan/ontrack-engineering`.

No other dependency is exempted. Every other rule and trait of ADR-0018 and
ADR-0020 stands unchanged.

`ontrack check` runs the track's check for ADR-0018. The track ships none
for ADR-0020.

## Consequences

### Positive

- One name in both files, which no longer depends on how the repository
  installs the track.

### Negative

- As before, a compromised release of the track is installed without the
  three days in which someone else might notice it.

## Alternatives Considered

- **Keep ADR-0033 and change only the configuration.** Its decision would
  name an alias the repository no longer installs.

## References

- [ADR-0033, the cooldown under the package name](ADR-0033-the-engineering-track-skips-the-cooldown-under-its-package-name.md),
  which this record supersedes, with ADR-0018 and ADR-0020.
