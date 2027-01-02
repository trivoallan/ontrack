## ADDED Requirements

### Requirement: Revision lines of a carried action
A `carried` line SHALL be followed, after its `- ` and `+ ` lines, by the revision lines `plan` prints for that ADR, in a dry run too.

#### Scenario: Described revision
- **WHEN** `ADR-0006-commits` is carried over from revision 1 to 2, and the track's copy holds `- Revision 2: a new recommendation.`
- **THEN** its `carried` line is followed by `    revision 2: a new recommendation.`

### Requirement: Command that rules a carried ADR again
When it carries rulings over, `apply` SHALL write to standard error `optional: <n> ruling(s) carried over, to rule again only if what changed calls for it`, then one line per ADR: two spaces and `npx ontrack review <reference>`. When decisions in force supersede the ADR, the lines SHALL name those decisions instead. Each reference SHALL be the one that holds once `apply` returns, so that the command runs as printed. The exit code MUST NOT change.

#### Scenario: One ruling carried over
- **WHEN** `trivoallan/ADR-0006-commits` is carried over and nothing else is to do
- **THEN** standard error names `npx ontrack review trivoallan/ADR-0006-commits`, and the exit code is `0`

#### Scenario: Superseded ADR
- **WHEN** `trivoallan/ADR-0006-commits` is carried over and `local/ADR-0001-commits`, in force, supersedes it
- **THEN** standard error names `npx ontrack review local/ADR-0001-commits`, and not the superseded ADR

#### Scenario: Rename in the same run
- **WHEN** `apply` carries over `ADR-0006-commits` while it renames `docs/adr/old/` to `docs/adr/trivoallan/`
- **THEN** standard error names `npx ontrack review trivoallan/ADR-0006-commits`, and under `--dry-run` `npx ontrack review old/ADR-0006-commits`

#### Scenario: Next run
- **WHEN** `apply` runs again with nothing to carry over
- **THEN** standard error does not hold the `optional:` line
