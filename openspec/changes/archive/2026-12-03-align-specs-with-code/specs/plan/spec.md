## MODIFIED Requirements

### Requirement: ADR lines
Step 2 SHALL be one line per ADR that is not `unchanged`, sorted by name: two spaces, the category left-aligned in a 12-character column, two spaces, the file name without `.md`, then two spaces and the ADR's title when it has one and the file name carries no slug after its number, as `ADR-0006-commits` does (see `adr-revision`); for `revised`, followed by ` (revision <local> → <upstream>)`.

#### Scenario: New ADR with its title
- **WHEN** track `trivoallan` ships `ADR-0001.md` whose first heading is `# ADR-0001: Record significant decisions as ADRs`, and the project has no copy
- **THEN** the ADR line is `  new           ADR-0001  Record significant decisions as ADRs`

#### Scenario: Revised ADR with its title
- **WHEN** track `platform` ships `SDR-0006.md` with `title: Commits` and `revision: 2`, and the local copy has `revision: 1`
- **THEN** the ADR line is `  revised       SDR-0006  Commits (revision 1 → 2)`

#### Scenario: ADR without a title
- **WHEN** a new ADR has neither a `title:` key nor a `# ` heading
- **THEN** its line ends with its name, with no trailing spaces

#### Scenario: Name with a slug
- **WHEN** a new ADR's file is `ADR-0006-commits.md` and it has `title: Commits`
- **THEN** its line ends with `ADR-0006-commits`, without the title

### Requirement: Output without a track
When the project has no track, `plan` SHALL print `no track found`, and SHALL write to stderr `next: install a track, for instance the public engineering track`, then `  npm i -D engineering@npm:@trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`; standard output and the exit code are what they are without it.

#### Scenario: No track
- **WHEN** the project has no dependency carrying an `ontrack` key
- **THEN** the output starts with `no track found`
- **AND** stderr reads `next: install a track, for instance the public engineering track`, then `  npm i -D engineering@npm:@trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`
- **AND** the exit code is `0` when the project has no ADR of its own
