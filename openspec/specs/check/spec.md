# check Specification

## Purpose
`ontrack check` runs the check command each decided ADR declares and reports which decisions the working tree departs from, in a form a coding agent can act on.

## Requirements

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
- **WHEN** track `trivoallan` ships an `accepted` ADR with `check: exit 1` in `node_modules` and the repository has no copy of it
- **THEN** no command runs

#### Scenario: Empty value
- **WHEN** an `accepted` ADR's frontmatter holds `check:` with nothing after the colon
- **THEN** it carries no check

### Requirement: The check command
The command SHALL be the value of the `check:` line, with a trailing `# comment` removed and one pair of matching surrounding quotes removed. Lines that follow the `check:` line are never part of the command.

#### Scenario: Comment and quotes removed
- **WHEN** an `accepted` ADR's frontmatter holds `check: "exit 1" # why`
- **THEN** it carries the check `exit 1`

### Requirement: Unchecked decisions
An ADR that carries decided traits (see `instructions`) and no check SHALL be reported as `unchecked`. An ADR whose command exits with code `78` SHALL be reported as `unchecked` too: the code is reserved for a command that has nothing to verify. An `accepted` ADR with neither decided traits nor a check SHALL NOT appear in the output.

#### Scenario: Traits without a check
- **WHEN** `trivoallan/ADR-0001-record-architecture-decisions` is `accepted` with a traits block and no `check:`
- **THEN** it is reported as `unchecked`

#### Scenario: Nothing to verify
- **WHEN** an ADR carries the check `echo "commits.tool is none, nothing to check"; exit 78`
- **THEN** it is reported as `unchecked`, its output is not printed, and it counts as unchecked in the last line

### Requirement: How a command runs
`ontrack check` SHALL run each command through the system shell, with the repository root as working directory, one at a time, in the order of the ADR references.

#### Scenario: Working directory
- **WHEN** an ADR carries the check `test -d docs/adr` and `ontrack check` runs at the repository root
- **THEN** it is reported as `pass`

### Requirement: The environment of a command
The command's environment SHALL be the caller's, with `ONTRACK_ADR` set to the path of the ADR's file relative to the repository root, with forward slashes: the value of the `adr:` line of a `fail`. When the caller's environment does not set `npm_config_loglevel`, the command's environment SHALL set it to `warn`; when it does, its value SHALL be kept.

#### Scenario: The command knows its ADR
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` carries the check `test "$ONTRACK_ADR" = docs/adr/trivoallan/ADR-0006-commits.md`
- **THEN** it is reported as `pass`

#### Scenario: One path per command
- **WHEN** `docs/adr/ADR-0001-a.md` and `docs/adr/trivoallan/ADR-0006-commits.md` both carry the check `echo "$ONTRACK_ADR"; exit 1`
- **THEN** the output lines of each `fail` hold that ADR's own path, equal to its `adr:` line

#### Scenario: The caller's environment is kept
- **WHEN** the caller's environment holds `ONTRACK_TEST_MARK=kept` and an ADR carries the check `test "$ONTRACK_TEST_MARK" = kept`
- **THEN** it is reported as `pass`

#### Scenario: npm notices are quiet
- **WHEN** the caller's environment does not set `npm_config_loglevel`, and an ADR carries a check that prints `npm notice run x` unless `npm_config_loglevel` is `warn`, then prints `the useful line` and exits with `1`
- **THEN** the lines after its `fail` hold `  | the useful line` and no `npm notice` line

#### Scenario: The caller's log level is kept
- **WHEN** the caller's environment holds `npm_config_loglevel=notice` and an ADR carries the same check
- **THEN** the lines after its `fail` hold `  | npm notice run x`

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
- **WHEN** `ontrack check` runs on a repository whose only ADR carries the check `true`
- **THEN** no file of the repository is created, modified or deleted

### Requirement: Conflicting traits stop the run
When `instructions` would fail on a trait conflict or on an inline `traits:` value, `ontrack check` MUST fail the same way, with exit code `1` and an empty standard output, without running any command.

#### Scenario: Two decided ADRs, one key
- **WHEN** `trivoallan/ADR-0006-commits` and `local/ADR-0012-commits` are both `accepted`, not superseded, both declare `commits:`, and one carries a check that would create a file
- **THEN** the exit code is `1`, standard output is empty, and the file is not created

### Requirement: One line per reported ADR
The output SHALL be lines on standard output, starting with one line per reported ADR, sorted by reference: the status (`pass`, `fail` or `unchecked`) padded with spaces to 11 characters, then `<title> (<reference>)`. The title is read as in `adr-revision`; without one, the reference stands alone, without parentheses.

#### Scenario: One of each
- **WHEN** `trivoallan/ADR-0006-commits` (title `Commits`) carries a check `echo "scope may not be empty"; exit 1`, `trivoallan/ADR-0009-branching` (title `Branching`) carries the check `true`, and `trivoallan/ADR-0001-record-architecture-decisions` (title `Record architecture decisions`) has decided traits and no check
- **THEN** the output is `test/fixtures/check/output.txt`, byte for byte: an `unchecked` line for ADR-0001, a `fail` line for ADR-0006 followed by `  adr: docs/adr/trivoallan/ADR-0006-commits.md`, its `  check:` line and `  | scope may not be empty`, a `pass` line for ADR-0009, then `1 failed, 1 passed, 1 unchecked`

### Requirement: The lines after a failure
After each `fail` line, the output SHALL hold `  adr: <path of the ADR's file relative to the repository root, with forward slashes>`, then `  check: <command>`, then each line of the command's standard output followed by each line of its standard error, prefixed with `  | `, with trailing blank lines removed. The output of a passing command SHALL NOT be printed.

#### Scenario: Standard output, then standard error
- **WHEN** `docs/adr/ADR-0001-a.md` carries the check `echo out; echo err >&2; exit 1`
- **THEN** its `fail` line is followed by `  adr: docs/adr/ADR-0001-a.md`, `  check: echo out; echo err >&2; exit 1`, `  | out` and `  | err`, and by no blank `  | ` line

### Requirement: The count line
The output SHALL end with a last line `<f> failed, <p> passed, <u> unchecked`. With no ADR to report, the output SHALL be the last line alone, with three zeros.

#### Scenario: Nothing to report
- **WHEN** the repository has no `docs/adr/` directory
- **THEN** the output is exactly `0 failed, 0 passed, 0 unchecked`

### Requirement: Exit code
`ontrack check` SHALL exit with code `2` when at least one check failed, and with code `0` otherwise. `unchecked` ADRs do not change the exit code, whether they carry no check or their command exited with `78`.

#### Scenario: A failed check
- **WHEN** one ADR's check fails and another's passes
- **THEN** the exit code is `2`

#### Scenario: Only passes and unchecked
- **WHEN** one ADR's check passes and another ADR is `unchecked`
- **THEN** the exit code is `0`

#### Scenario: A command with nothing to verify
- **WHEN** the only ADR carrying a check has the command `exit 78`
- **THEN** the exit code is `0`

### Requirement: The decided traits reach every command
Each command's environment SHALL hold `ONTRACK_TRAITS`: one JSON object merging the decided traits of every ADR in force, as `instructions` reads them, each value parsed as YAML. It SHALL be `{}` when no ADR in force decides a trait. A value the caller set is replaced.

#### Scenario: The command reads the traits of every ADR in force
- **WHEN** `trivoallan/ADR-0006-commits` decides `commits: { tool: commitlint, scopes: [cli, check] }`, `trivoallan/ADR-0009-branching` decides `branching: { merge: squash }`, and ADR-0009 carries the check `node -e 'const t = JSON.parse(process.env.ONTRACK_TRAITS); process.exit(t.commits.tool === "commitlint" && t.commits.scopes[1] === "check" && t.branching.merge === "squash" ? 0 : 1)'`
- **THEN** it is reported as `pass`

#### Scenario: One group decided by two ADRs
- **WHEN** `trivoallan/ADR-0003-architecture` decides `architecture.pattern: monolithic` and `trivoallan/ADR-0010-architecture-documentation` decides `architecture.document: arc42`
- **THEN** `ONTRACK_TRAITS` holds `"architecture": {"pattern": "monolithic", "document": "arc42"}`

#### Scenario: A superseded ADR contributes nothing
- **WHEN** `local/ADR-0012-commits` is `accepted`, supersedes `trivoallan/ADR-0006-commits`, and decides `commits.tool: none`, while ADR-0006 decides `commits.tool: commitlint`
- **THEN** `ONTRACK_TRAITS` holds `"commits": {"tool": "none"}`

#### Scenario: A proposed ADR contributes nothing
- **WHEN** the only ADR with traits is `proposed`, and an `accepted` ADR carries the check `test "$ONTRACK_TRAITS" = '{}'`
- **THEN** it is reported as `pass`

### Requirement: Unparsable traits stop the run
When the traits block of an ADR in force is not valid YAML, `ontrack check` MUST exit with code `1` and an empty standard output, naming the ADR's file on standard error, without running any command.

#### Scenario: Broken traits block
- **WHEN** an `accepted` ADR's traits block holds `commits: { tool: commitlint`, and another ADR carries a check that would create a file
- **THEN** the exit code is `1`, standard output is empty, standard error names the ADR's file, and the file is not created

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
