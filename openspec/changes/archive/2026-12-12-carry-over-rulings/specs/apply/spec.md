## MODIFIED Requirements

### Requirement: Lines apply may change
In an ADR the repository already holds, `apply` MUST NOT change any line other than `revision:` (see "Confirming an undetermined ADR" and "Carrying over a ruling"), the check line (see "Check line synchronized") and the instructions lines (see "Instructions lines synchronized").

#### Scenario: Only the synchronized lines change
- **WHEN** an ADR the repository holds has a status, traits, a date and authors, and `apply` synchronizes its check line and its instructions lines
- **THEN** after `apply` only its check line and its instructions lines differ

### Requirement: Output order
`apply` SHALL print, per track, one line per action (`imported`, `moved`, `confirmed`, `carried`, `synced`, `pruned`, laid out like `plan` lines), then the links to update, then the `AGENTS.md` lines (see `agents-file`), then the `plan` output of what still needs a human, if anything.

#### Scenario: Partly pending
- **WHEN** a track has one `new` and one `revised` ADR
- **THEN** `apply` imports the new one, prints it as `imported`, prints the `revised` line under what remains, and exits with `2`

### Requirement: Synced action lines
A `synced` or `carried` line SHALL be followed by the same `- ` and `+ ` lines `plan` prints for that ADR.

#### Scenario: Only a check to synchronize
- **WHEN** track `trivoallan` has one `check` ADR, `ADR-0006-commits`, with a local line `check: exit 0` and a track line `check: exit 1`, and everything else is current
- **THEN** `apply` prints `trivoallan: 1 synced`, then `  synced        ADR-0006-commits`, then `    - check: exit 0`, then `    + check: exit 1`, and exits with `0`

## ADDED Requirements

### Requirement: Carrying over a ruling
For each `carried` ADR, `apply` SHALL write the track's `revision:` into the local copy, as `--confirm` does, then synchronize its check line and its instructions lines as for a `check` or `instructions` ADR. Its status, traits, date, authors and body MUST NOT change. It SHALL print the action as `carried`, laid out like a `plan` line, with ` (revision <local> → <upstream>)`.

#### Scenario: Only the revision moves
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, with the track's check line and instructions lines
- **THEN** `apply` prints `trivoallan: 1 carried`, then `  carried       ADR-0006-commits (revision 1 → 2)`, the copy differs only by `revision: 2`, `plan` then reports it `unchanged`, and the exit code is `0`

#### Scenario: Check and instructions come with it
- **WHEN** `ADR-0006-commits` is `carried`, with a local line `check: exit 0`, and the track ships `check: exit 1` and the instruction `A.`
- **THEN** after `apply` the copy holds `revision: 2`, `check: exit 1` and the instruction `A.`, and its `carried` line is followed by `    - check: exit 0`, `    + check: exit 1`, then `    + A.`

#### Scenario: Dry run
- **WHEN** `apply --dry-run` runs on a `carried` ADR
- **THEN** it prints the `carried` line and writes nothing
