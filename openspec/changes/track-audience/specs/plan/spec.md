## MODIFIED Requirements

### Requirement: Output steps
The output SHALL follow the contract in the commands reference, `docs/commands.md`, per track, tracks sorted by alias, in these steps, in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after a `check` or `instructions` ADR's line;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the audience line, when there is one (see "Audience line").

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

## ADDED Requirements

### Requirement: Audience line
When a track's audience is `private`, step 6 SHALL be one line: `  audience: private track, public repository` when the repository's audience is `public`, and `  audience: private track; declare this repository's audience in its package.json` when the repository declares none. A `public` or undeclared track, or a `private` repository, SHALL give no audience line. The line SHALL be printed whether or not the track has other findings, and with or without `--all`.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"audience": "private"`, every one of its 14 ADRs is up to date, and the project's `package.json` declares `"audience": "public"`
- **THEN** the output is `platform: 14 unchanged`, then `  audience: private track, public repository`

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"audience": "private"` and the project's `package.json` declares no audience
- **THEN** the track's lines end with `  audience: private track; declare this repository's audience in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"audience": "private"` and the project's `package.json` declares `"audience": "private"`
- **THEN** no audience line is printed

### Requirement: Audience and the exit code
A `private` track imported into a `public` repository SHALL make `plan` exit with `2`. The audience line of a repository that declares no audience SHALL NOT change the exit code.

#### Scenario: Private track, public repository
- **WHEN** the only finding is a track whose audience is `private`, in a repository whose audience is `public`
- **THEN** the exit code is `2`

#### Scenario: Private track, undeclared repository
- **WHEN** every ADR is unchanged and the only other line is the audience line of a `private` track in a repository that declares no audience
- **THEN** the exit code is `0`
