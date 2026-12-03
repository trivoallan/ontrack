## MODIFIED Requirements

### Requirement: The environment of a command
The command's environment SHALL be the caller's, with `ONTRACK_ADR` set to the path of the ADR's file relative to the project root, with forward slashes: the value of the `adr:` line of a `fail`.

#### Scenario: The command knows its ADR
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` carries the check `test "$ONTRACK_ADR" = docs/adr/trivoallan/ADR-0006-commits.md`
- **THEN** it is reported as `pass`

#### Scenario: One path per command
- **WHEN** `docs/adr/ADR-0001-a.md` and `docs/adr/trivoallan/ADR-0006-commits.md` both carry the check `echo "$ONTRACK_ADR"; exit 1`
- **THEN** the output lines of each `fail` hold that ADR's own path, equal to its `adr:` line

#### Scenario: The caller's environment is kept
- **WHEN** the caller's environment holds `ONTRACK_TEST_MARK=kept` and an ADR carries the check `test "$ONTRACK_TEST_MARK" = kept`
- **THEN** it is reported as `pass`

### Requirement: One line per reported ADR
The output SHALL follow the contract in the commands reference, `docs/commands.md`, as lines on standard output, starting with one line per reported ADR, sorted by reference: the status (`pass`, `fail` or `unchecked`) padded with spaces to 11 characters, then `<title> (<reference>)`. The title is read as in `adr-revision`; without one, the reference stands alone, without parentheses.

#### Scenario: One of each
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) carries a check `echo "scope may not be empty"; exit 1`, `trivoallan/ADR-0009-branching` (title `Branching`) carries the check `true`, and `trivoallan/ADR-0001-record-architecture-decisions` (title `Record architecture decisions`) has decided traits and no check
- **THEN** the output is the example of the commands reference, `docs/commands.md`, byte for byte: an `unchecked` line for ADR-0001, a `fail` line for ADR-0006 followed by `  adr: docs/adr/trivoallan/ADR-0006-commits.md`, its `  check:` line and `  | scope may not be empty`, a `pass` line for ADR-0009, then `1 failed, 1 passed, 1 unchecked`
