## Decisions

- **Only the track's copy is read.** `requires:` says what a selection brings, as `domain:` does. A change of it is no revision, and `apply` does not copy it into the repository's copy.
- **An ADR the repository holds is a selection.** When a release adds a requirement to it, the required ADR is `new`. `add` changes nothing on an ADR already held: `plan` shows what it lacks, and `apply` imports it.
- **A rejected ADR requires nothing.** The convention does not apply, so what it presumes is not needed.
- **An entry is an identifier or a file name, never a reference.** The repository chooses the alias, so the track cannot write it.
- **The two reports leave the exit code alone.** The repository cannot correct the track's entry. A rejection next to an accepted ADR can be deliberate, with its reasons in the copy. Exit code `2` would then last forever.
- **A superseded ADR is out of the report.** It carries no decision, so a rejected ADR it requires contradicts nothing. It still selects, since a selection reads the status of the copy only.

## Alternatives

- An error for an entry that designates no ADR: one mistake of a track would stop `plan` and `apply` for every track.
- Importing a required ADR only through `add`: a subscribed domain would then bring ADRs whose ground is missing.
