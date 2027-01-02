## MODIFIED Requirements

### Requirement: Command help
The `ontrack` command SHALL print to standard output a help text listing its subcommands, including `plan`, `add`, `instructions`, `review`, `decide` and `check`, and exit with code `0`, when run with `--help`, `-h`, or no argument.

#### Scenario: Help requested explicitly
- **WHEN** the user runs `ontrack --help`
- **THEN** standard output lists the `plan`, `add`, `instructions`, `review`, `decide` and `check` subcommands
- **AND** the exit code is `0`

#### Scenario: No argument
- **WHEN** the user runs `ontrack` with no argument
- **THEN** the same help is printed
- **AND** the exit code is `0`

### Requirement: A code is stable
A code SHALL name one failure. It MUST NOT be given to another failure, in the same version or a later one, and the message of a failure MAY change without its code changing. The hundreds group the codes: `E1nn` for the repository's `package.json` and its tracks, `E2nn` for the ADRs under `docs/adr/`, `E3nn` for what `review` is asked, `E4nn` for what `init` is asked, `E5nn` for what `add` is asked.

#### Scenario: One code, one failure
- **WHEN** the source gives the code `E105` to two failures
- **THEN** the test suite fails
