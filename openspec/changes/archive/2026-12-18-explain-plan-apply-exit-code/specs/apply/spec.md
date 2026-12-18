## ADDED Requirements

### Requirement: Exit code explained
When `apply` exits with `2` in its text form, the last line on standard error SHALL say that what is listed still needs a person and that this is not a failure. The `--json` output SHALL NOT carry it.

#### Scenario: A revised ADR left to rule
- **WHEN** `ontrack apply` leaves a `revised` ADR
- **THEN** it exits with `2`
- **AND** standard error ends with `exit code 2: what is listed above still needs a person, this is not a failure`

### Requirement: Run in a track's own directory
When the project has no track and its `package.json` declares a track, `apply` SHALL write on standard error the lines `plan` writes there.

#### Scenario: Right after init --track
- **WHEN** `ontrack apply` runs in the directory `init --track` created
- **THEN** standard error names the track and holds the `file:` install of a repository next to it
