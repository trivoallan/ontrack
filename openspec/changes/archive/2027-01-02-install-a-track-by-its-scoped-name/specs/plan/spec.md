## MODIFIED Requirements

### Requirement: Output without a track
When the repository has no track, `plan` SHALL print `no track found`, and SHALL write to stderr `optional: a track can rule conventions for this repository, for instance the public engineering track`, then `  npm i -D @trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`; standard output and the exit code are what they are without it.

#### Scenario: No track
- **WHEN** the repository has no dependency carrying an `ontrack` key
- **THEN** the output starts with `no track found`
- **AND** stderr reads `optional: a track can rule conventions for this repository, for instance the public engineering track`, then `  npm i -D @trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`
- **AND** the exit code is `0` when the repository has no ADR of its own

### Requirement: Run in a track's own directory
When the repository has no track and its `package.json` has a `name` and an `ontrack` key with `adr`, `plan` SHALL write on standard error, in place of the track offer, `this directory is the track <name>: plan and apply run in a repository that installs it, for instance one next to it`, then the `npm i -D <name>@file:../<directory>` and `npx ontrack plan` lines that `init --track` prints. In the command, `<name>` SHALL be the package name, or the declared `ontrack.namespace` when that is not the package name without its scope.

#### Scenario: Right after init --track
- **WHEN** `ontrack plan` runs in the directory `init --track` created for `@acme/platform-track`
- **THEN** standard output is `no track found`
- **AND** standard error names the track and holds `npm i -D @acme/platform-track@file:../<directory>`
