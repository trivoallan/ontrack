## MODIFIED Requirements

### Requirement: The environment of a command
The command's environment SHALL be the caller's, with `ONTRACK_ADR` set to the path of the ADR's file relative to the project root, with forward slashes: the value of the `adr:` line of a `fail`. When the caller's environment does not set `npm_config_loglevel`, the command's environment SHALL set it to `warn`; when it does, its value SHALL be kept.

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
