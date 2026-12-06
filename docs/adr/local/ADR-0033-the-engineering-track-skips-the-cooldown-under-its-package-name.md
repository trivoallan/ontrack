---
adr: ADR-0033
slug: the-engineering-track-skips-the-cooldown-under-its-package-name
title: The engineering track skips the cooldown under its package name
status: accepted
date: 2026-12-06
authors: [Tristan Rivoallan]
supersedes: [ADR-0026, ontrack-engineering/ADR-0018, ontrack-engineering/ADR-0020]
check: npx --no-install ontrack-engineering-check ADR-0018
traits:
  dependencies:
    updater: dependabot
    automerge: patch
  admission:
    approver: person
    install_scripts: ignored
---

# The engineering track skips the cooldown under its package name

## Status

Accepted

## Context

[ADR-0026](ADR-0026-the-engineering-track-skips-the-cooldown-under-its-new-alias.md)
exempts the engineering track from the three-day cooldown of
[ADR-0018](../ontrack-engineering/ADR-0018-dependencies.md) rule 2 and
[ADR-0020](../ontrack-engineering/ADR-0020-adding-dependencies.md) rule 2,
for the reasons of ADR-0023 and ADR-0024, which stand. Its decision names
the alias `engineering` in `.github/dependabot.yml`, and it says that a
renamed alias needs a new ADR.

[ADR-0032](ADR-0032-a-tracks-default-namespace-is-its-package-name-without-the-scope.md)
makes a track's default namespace its package name without the scope. This
repository follows it and now installs the track under the alias
`ontrack-engineering` (trivoallan/ontrack#301).

## Decision

Rule 2 of ADR-0018 and rule 2 of ADR-0020 apply to every dependency except
the engineering track, which is neither delayed when proposed nor when
installed:

- `.github/dependabot.yml`: the root npm entry lists `ontrack-engineering`
  under `cooldown.exclude`;
- `.npmrc`: `min-release-age-exclude[]=@trivoallan/ontrack-engineering`.

No other dependency is exempted. Every other rule and trait of ADR-0018 and
ADR-0020 stands unchanged: `dependencies.updater: dependabot`,
`dependencies.automerge: patch`, `admission.approver: person`,
`admission.install_scripts: ignored`.

`ontrack check` runs the track's check for ADR-0018. The track ships none
for ADR-0020.

## Consequences

### Positive

- The record names the alias the repository uses.

### Negative

- As in ADR-0024: a compromised release of the track is installed without
  the three days in which someone else might notice it.

### Neutral

- `.npmrc` names the package, not the alias, and does not change.
- A renamed alias still needs `.github/dependabot.yml` updated, and a new
  ADR.

## Alternatives Considered

- **Keep ADR-0026 and change only the configuration.** Its decision would
  name an alias the repository no longer installs.

## References

- [ADR-0026](ADR-0026-the-engineering-track-skips-the-cooldown-under-its-new-alias.md),
  which this record supersedes, with ADR-0018 and ADR-0020.
- [ADR-0032](ADR-0032-a-tracks-default-namespace-is-its-package-name-without-the-scope.md),
  which sets the alias.
- [ADR-0025](ADR-0025-a-ruled-adr-follows-the-files-it-references.md), under
  which the references of the ruled ADRs follow the rename.
