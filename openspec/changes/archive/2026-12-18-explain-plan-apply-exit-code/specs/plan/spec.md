## ADDED Requirements

### Requirement: Exit code explained
When `plan` exits with `2` in its text form, the last line on standard error SHALL say that the changes listed are pending and that this is not a failure. The `--json` output SHALL NOT carry it.

#### Scenario: Changes pending
- **WHEN** `ontrack plan` finds a change to make
- **THEN** it exits with `2`
- **AND** standard error ends with `exit code 2: the changes listed above are pending, this is not a failure`

#### Scenario: Nothing to change
- **WHEN** `ontrack plan` finds nothing to change
- **THEN** it exits with `0` and writes no such line

### Requirement: Run in a track's own directory
When the project has no track and its `package.json` has a `name` and an `ontrack` key with `adr`, `plan` SHALL write on standard error, in place of the track offer, `this directory is the track <name>: plan and apply run in a repository that installs it, for instance one next to it`, then the `npm i -D <namespace>@file:../<directory>` and `npx ontrack plan` lines that `init --track` prints. `<namespace>` SHALL be the declared `ontrack.namespace`, or the package name without its scope.

#### Scenario: Right after init --track
- **WHEN** `ontrack plan` runs in the directory `init --track` created for `@acme/platform-track`
- **THEN** standard output is `no track found`
- **AND** standard error names the track and holds `npm i -D platform-track@file:../<directory>`
