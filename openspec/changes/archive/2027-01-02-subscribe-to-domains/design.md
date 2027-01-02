## Decisions

- **An unknown domain is a finding, not an error.** The track owns the names, and a release can rename one. An error would stop `plan` and `apply` for every track until someone edits `package.json`. A line and exit code `2` still make a typo visible.
- **`apply` reports it too.** It imports what it can, then lists the domain under `remaining:`, since only a person can correct the name.
- **A name is compared as written, case included.** ontrack does not guess that two spellings mean the same domain. The line that lists the existing names shows the right one.
- **The domain is read in the track's copy only.** It selects ADRs the repository does not hold. An ADR it holds is selected already, whatever its domain.
- **A change of `domain:` is no revision.** It changes no ruling, so `plan` says nothing of it on a copy the repository holds.

## Alternatives

- Reading the domains in the README table of the track: that table is written for people, and the issue has it follow the key.
- An error, as for an alias that is not installed: the repository chose that alias, while it does not choose the domains.
- A domain as a folder or a prefix of the file name: both would change the reference of each ADR.
