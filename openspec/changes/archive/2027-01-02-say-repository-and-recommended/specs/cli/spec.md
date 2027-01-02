## MODIFIED Requirements

### Requirement: Exit codes shared by subcommands
Every `ontrack` subcommand SHALL exit with one of three codes: `0` when there is nothing to do, `2` when changes are pending or a check failed, `1` on error. No other code is emitted on purpose.

#### Scenario: Pending changes
- **WHEN** the user runs `ontrack plan` in a repository where a track revised an imported ADR
- **THEN** the exit code is `2`

#### Scenario: Failed check
- **WHEN** the user runs `ontrack check` in a repository where a decided ADR's check command exits with a non-zero code
- **THEN** the exit code is `2`

#### Scenario: Error
- **WHEN** the user runs `ontrack plan` in a directory without a `package.json`
- **THEN** standard error explains the problem
- **AND** the exit code is `1`

### Requirement: A code is stable
A code SHALL name one failure. It MUST NOT be given to another failure, in the same version or a later one, and the message of a failure MAY change without its code changing. The hundreds group the codes: `E1nn` for the repository's `package.json` and its tracks, `E2nn` for the ADRs under `docs/adr/`, `E3nn` for what `review` is asked, `E4nn` for what `init` is asked.

#### Scenario: One code, one failure
- **WHEN** the source gives the code `E105` to two failures
- **THEN** the test suite fails

### Requirement: Canonical command form
Every command ontrack prints, in its prompts, next steps, errors and instructions block, SHALL say `npx -p @trivoallan/ontrack ontrack`, whether or not the repository installs ontrack. In the repository of `@trivoallan/ontrack` itself, it SHALL say `npx ontrack`.

#### Scenario: A repository that installs ontrack
- **WHEN** `ontrack decide` runs in a repository with `node_modules/.bin/ontrack`
- **THEN** every command in its prompt says `npx -p @trivoallan/ontrack ontrack`

#### Scenario: The ontrack repository
- **WHEN** a command runs in the repository whose package.json is named `@trivoallan/ontrack`
- **THEN** the commands it prints say `npx ontrack`
