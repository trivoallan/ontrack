## MODIFIED Requirements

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

### Requirement: ontrack check changes nothing itself
`ontrack check` itself MUST NOT create, modify or delete any file, and MUST NOT make any network call; what the commands do is theirs.

#### Scenario: A run that only passes
- **WHEN** `ontrack check` runs on a repository whose only ADR carries the check `true`
- **THEN** no file of the repository is created, modified or deleted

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
