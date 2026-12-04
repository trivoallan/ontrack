## MODIFIED Requirements

### Requirement: Output steps
The output SHALL follow the contract in the commands reference, `docs/commands.md`, per track, tracks sorted by alias, in these steps, in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after a `check` or `instructions` ADR's line;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the visibility line, when there is one (see "Visibility line").

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

## ADDED Requirements

### Requirement: Visibility line
When a track's visibility is `private`, step 6 SHALL be one line: `  visibility: private track, public repository` when the repository's visibility is `public`, and `  visibility: private track; declare this repository's visibility in its package.json` when the repository declares none. A `public` or undeclared track, or a `private` repository, SHALL give no visibility line. The line SHALL be printed whether or not the track has other findings, and with or without `--all`.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, every one of its 14 ADRs is up to date, and the project's `package.json` declares `"visibility": "public"`
- **THEN** the output is `platform: 14 unchanged`, then `  visibility: private track, public repository`

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the project's `package.json` declares no visibility
- **THEN** the track's lines end with `  visibility: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the project's `package.json` declares `"visibility": "private"`
- **THEN** no visibility line is printed

### Requirement: Visibility and the exit code
A `private` track imported into a `public` repository SHALL make `plan` exit with `2`. The visibility line of a repository that declares no visibility SHALL NOT change the exit code.

#### Scenario: Private track, public repository
- **WHEN** the only finding is a track whose visibility is `private`, in a repository whose visibility is `public`
- **THEN** the exit code is `2`

#### Scenario: Private track, undeclared repository
- **WHEN** every ADR is unchanged and the only other line is the visibility line of a `private` track in a repository that declares no visibility
- **THEN** the exit code is `0`
