## ADDED Requirements

### Requirement: Exit code explained
When `check` exits with `2` in its text form, the last line on standard error SHALL say that at least one check failed. It SHALL say that this is a failure. The `--json` output SHALL NOT carry it, and standard output SHALL NOT change.

#### Scenario: A failed check
- **WHEN** one ADR's check fails and `ontrack check` runs
- **THEN** the exit code is `2`
- **AND** standard error is `exit code 2: at least one check listed above failed, this is a failure`

#### Scenario: No failure
- **WHEN** no check fails
- **THEN** standard error is empty

#### Scenario: JSON output
- **WHEN** one ADR's check fails and `ontrack --json check` runs
- **THEN** the exit code is `2` and standard error is empty
