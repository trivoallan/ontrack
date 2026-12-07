## MODIFIED Requirements

### Requirement: One line per reported ADR
The output SHALL follow the contract in the commands reference, `docs/commands/check-output.md`, as lines on standard output, starting with one line per reported ADR, sorted by reference: the status (`pass`, `fail` or `unchecked`) padded with spaces to 11 characters, then `<title> (<reference>)`. The title is read as in `adr-revision`; without one, the reference stands alone, without parentheses.

#### Scenario: One of each
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) carries a check `echo "scope may not be empty"; exit 1`, `trivoallan/ADR-0009-branching` (title `Branching`) carries the check `true`, and `trivoallan/ADR-0001-record-architecture-decisions` (title `Record architecture decisions`) has decided traits and no check
- **THEN** the output is the example of the commands reference, `docs/commands/check-output.md`, byte for byte: an `unchecked` line for ADR-0001, a `fail` line for ADR-0006 followed by `  adr: docs/adr/trivoallan/ADR-0006-commits.md`, its `  check:` line and `  | scope may not be empty`, a `pass` line for ADR-0009, then `1 failed, 1 passed, 1 unchecked`
