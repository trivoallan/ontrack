## ADDED Requirements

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
