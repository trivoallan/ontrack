## REMOVED Requirements

### Requirement: ADRs carrying a check
**Reason**: At 514 characters it stated which ADRs carry a check and how their command is read in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: `ontrack check` does not change.

### Requirement: Running the commands
**Reason**: At 755 characters it stated how a command runs, its environment, its outcome and what `ontrack check` itself must not do in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: `ontrack check` does not change.

### Requirement: Output format
**Reason**: At 860 characters it stated the three parts of the output in one block. It is split into the requirements added below, which keep its text and its scenarios.
**Migration**: None: the output of `ontrack check` does not change.

## ADDED Requirements

### Requirement: Which ADRs carry a check
The ADRs read, their status and their supersession SHALL be those of `instructions`. An ADR SHALL carry a check when it is `accepted`, is not superseded, and its frontmatter has a `check:` line at column zero with a non-empty value. `ontrack check` reads `docs/adr/` only, and needs no `package.json` and no `node_modules`.

#### Scenario: Accepted ADR with a check
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` is `accepted` with `check: npx commitlint --from origin/main`
- **THEN** it carries the check `npx commitlint --from origin/main`

#### Scenario: Proposed ADR
- **WHEN** an ADR is `proposed` with `check: exit 1`
- **THEN** its command does not run and the ADR does not appear in the output

#### Scenario: Superseded ADR
- **WHEN** `local/ADR-0012-commits` is `accepted` with `supersedes: [trivoallan/ADR-0006]` and no `check:`, and `trivoallan/ADR-0006-commits` is `accepted` with `check: exit 1`
- **THEN** the command of `trivoallan/ADR-0006-commits` does not run

#### Scenario: Shipped ADRs are not read
- **WHEN** track `trivoallan` ships an `accepted` ADR with `check: exit 1` in `node_modules` and the project has no copy of it
- **THEN** no command runs

#### Scenario: Empty value
- **WHEN** an `accepted` ADR's frontmatter holds `check:` with nothing after the colon
- **THEN** it carries no check

### Requirement: The check command
The command SHALL be the value of the `check:` line, with a trailing `# comment` removed and one pair of matching surrounding quotes removed. Lines that follow the `check:` line are never part of the command.

#### Scenario: Comment and quotes removed
- **WHEN** an `accepted` ADR's frontmatter holds `check: "exit 1" # why`
- **THEN** it carries the check `exit 1`

### Requirement: How a command runs
`ontrack check` SHALL run each command through the system shell, with the project root as working directory, one at a time, in the order of the ADR references.

#### Scenario: Working directory
- **WHEN** an ADR carries the check `test -d docs/adr` and `ontrack check` runs at the project root
- **THEN** it is reported as `pass`

### Requirement: The environment of a command
The command's environment SHALL be the caller's, with `ONTRACK_ADR` set to the path of the ADR's file relative to the project root, with forward slashes: the value of the `rule:` line of a `fail`.

#### Scenario: The command knows its ADR
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` carries the check `test "$ONTRACK_ADR" = docs/adr/trivoallan/ADR-0006-commits.md`
- **THEN** it is reported as `pass`

#### Scenario: One path per command
- **WHEN** `docs/adr/ADR-0001-a.md` and `docs/adr/trivoallan/ADR-0006-commits.md` both carry the check `echo "$ONTRACK_ADR"; exit 1`
- **THEN** the output lines of each `fail` hold that ADR's own path, equal to its `adr:` line

#### Scenario: The caller's environment is kept
- **WHEN** the caller's environment holds `ONTRACK_TEST_MARK=kept` and an ADR carries the check `test "$ONTRACK_TEST_MARK" = kept`
- **THEN** it is reported as `pass`

### Requirement: Every command runs
`ontrack check` SHALL run every command even after one has failed.

#### Scenario: A failure does not stop the run
- **WHEN** `local/ADR-0001-a` carries the check `exit 1` and `local/ADR-0002-b` carries the check `true`
- **THEN** `local/ADR-0001-a` is reported as `fail` and `local/ADR-0002-b` as `pass`

### Requirement: The outcome of a command
A command SHALL pass when it exits with code `0`, and SHALL be unchecked when it exits with code `78`. Any other outcome SHALL fail: another non-zero exit code, a termination by signal, or a command that cannot be started.

#### Scenario: Passing command
- **WHEN** an ADR carries the check `true`
- **THEN** it is reported as `pass`

#### Scenario: Failing command
- **WHEN** an ADR carries the check `exit 3`
- **THEN** it is reported as `fail`

#### Scenario: Unknown program
- **WHEN** an ADR carries the check `no-such-program-xyz`
- **THEN** it is reported as `fail`, and the shell's message appears in its output lines

### Requirement: ontrack check changes nothing itself
`ontrack check` itself MUST NOT create, modify or delete any file, and MUST NOT make any network call; what the commands do is theirs.

#### Scenario: A run that only passes
- **WHEN** `ontrack check` runs on a project whose only ADR carries the check `true`
- **THEN** no file of the project is created, modified or deleted

### Requirement: One line per reported ADR
The output SHALL follow the contract in the commands reference, `docs/commands.md`, as lines on standard output, starting with one line per reported ADR, sorted by reference: the status (`pass`, `fail` or `unchecked`) padded with spaces to 11 characters, then `<title> (<reference>)`. The title is read as in `adr-revision`; without one, the reference stands alone, without parentheses.

#### Scenario: One of each
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) carries a check `echo "scope may not be empty"; exit 1`, `trivoallan/ADR-0009-branching` (title `Branching`) carries the check `true`, and `trivoallan/ADR-0001-record-architecture-decisions` (title `Record architecture decisions`) has decided traits and no check
- **THEN** the output is the example of the commands reference, `docs/commands.md`, byte for byte: an `unchecked` line for ADR-0001, a `fail` line for ADR-0006 followed by `  rule: docs/adr/trivoallan/ADR-0006-commits.md`, its `  check:` line and `  | scope may not be empty`, a `pass` line for ADR-0009, then `1 failed, 1 passed, 1 unchecked`

### Requirement: The lines after a failure
After each `fail` line, the output SHALL hold `  adr: <path of the ADR's file relative to the project root, with forward slashes>`, then `  check: <command>`, then each line of the command's standard output followed by each line of its standard error, prefixed with `  | `, with trailing blank lines removed. The output of a passing command SHALL NOT be printed.

#### Scenario: Standard output, then standard error
- **WHEN** `docs/adr/ADR-0001-a.md` carries the check `echo out; echo err >&2; exit 1`
- **THEN** its `fail` line is followed by `  adr: docs/adr/ADR-0001-a.md`, `  check: echo out; echo err >&2; exit 1`, `  | out` and `  | err`, and by no blank `  | ` line

### Requirement: The count line
The output SHALL end with a last line `<f> failed, <p> passed, <u> unchecked`. With no ADR to report, the output SHALL be the last line alone, with three zeros.

#### Scenario: Nothing to report
- **WHEN** the project has no `docs/adr/` directory
- **THEN** the output is exactly `0 failed, 0 passed, 0 unchecked`
