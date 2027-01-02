## ADDED Requirements

### Requirement: ADRs not selected
An ADR of an on-demand track (see `tracks`) SHALL be `available` when it has no local copy and the track's copy does not have `status: accepted`.

#### Scenario: Not selected in an on-demand track
- **WHEN** track `platform` is on-demand and ships `SDR-0006.md` as `proposed`, and the repository has no copy
- **THEN** the ADR is `available`

#### Scenario: Shipped accepted by an on-demand track
- **WHEN** track `platform` is on-demand and ships `SDR-0001.md` as `accepted`, and the repository has no copy
- **THEN** the ADR is `new`

#### Scenario: Held in an on-demand track
- **WHEN** track `platform` is on-demand and ships `revision: 2` of an ADR whose local copy, accepted or not, has `revision: 1` and other trait keys
- **THEN** the ADR is `revised`

## MODIFIED Requirements

### Requirement: Track ADR categories
Each track ADR SHALL be classified as:
- `new` when it has no local copy, unless `available`;
- `revised` when its local copy is `stale` against it (see `adr-revision`), unless `carried`;
- `carried` when its local copy is `stale` against it, has `status: accepted`, and holds the same trait keys (see `adr-revision`, "Same trait keys");
- `undetermined` or `unreadable` when the comparison says so;
- one of the categories of an up-to-date copy when the local copy is `up-to-date`.

#### Scenario: Revised upstream
- **WHEN** the local copy has `revision: 1` and the track ships `revision: 2`
- **THEN** the ADR is `revised`

#### Scenario: Revised wins over check
- **WHEN** the local copy has `revision: 1` and no `check:` line, and the track ships `revision: 2` and `check: exit 0`
- **THEN** the ADR is `revised`, not `check`

#### Scenario: Revised wins over instructions
- **WHEN** the local copy has `revision: 1` and no instructions, and the track ships `revision: 2` with instructions
- **THEN** the ADR is `revised`, not `instructions`

#### Scenario: Revision that keeps the trait keys
- **WHEN** the local copy has `status: accepted`, `revision: 1` and `commits.tool: commitlint`, and the track ships `revision: 2` with `commits.tool` empty
- **THEN** the ADR is `carried`

#### Scenario: Revision that adds a trait key
- **WHEN** the local copy has `status: accepted`, `revision: 1` and `commits.tool: commitlint`, and the track ships `revision: 2` with `commits.tool` and `commits.scopes`
- **THEN** the ADR is `revised`

#### Scenario: A rejected copy is not carried
- **WHEN** the local copy has `status: rejected` and `revision: 1`, and the track ships `revision: 2` with trait keys
- **THEN** the ADR is `revised`

### Requirement: Summary line
Step 1 SHALL be `<alias>: <counts>`, with counts in the order revised, carried, new, removed, undetermined, unreadable, check, instructions, available, unchanged, zero counts omitted except `unchanged`.

#### Scenario: Nothing to do
- **WHEN** every ADR of track `platform` is up to date, nothing needs to move, and the `AGENTS.md` instructions block is current
- **THEN** the output is exactly `platform: 14 unchanged`
- **AND** the exit code is `0`

#### Scenario: Available ADRs
- **WHEN** on-demand track `platform` has 12 available ADRs and 2 unchanged
- **THEN** the first line is `platform: 12 available, 2 unchanged`, and no ADR line follows

#### Scenario: Mixed track
- **WHEN** track `platform` has 2 revised ADRs, 1 new one and 11 unchanged
- **THEN** the first line is `platform: 2 revised, 1 new, 11 unchanged`, followed by the three indented ADR lines

### Requirement: ADR lines
Step 2 SHALL be one line per ADR that is neither `unchanged` nor `available`, sorted by name: two spaces, the category left-aligned in a 12-character column, two spaces, the file name without `.md`, then two spaces and the ADR's title when it has one and the file name carries no slug after its number, as `ADR-0006-commits` does (see `adr-revision`); for `revised` and `carried`, followed by ` (revision <local> → <upstream>)`.

#### Scenario: New ADR with its title
- **WHEN** track `trivoallan` ships `ADR-0001.md` whose first heading is `# ADR-0001: Record significant decisions as ADRs`, and the repository has no copy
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

#### Scenario: Carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2
- **THEN** the ADR line is `  carried       ADR-0006-commits (revision 1 → 2)`

### Requirement: Exit code
`plan` SHALL exit with `2` when any track has a `new`, `revised`, `removed`, `undetermined`, `unreadable`, `check` or `instructions` ADR, a `carried` ADR whose check line or instructions lines differ from the track's, or a migration, or when a `supersedes:` entry designates no ADR, or when the `AGENTS.md` instructions block is `missing`, `out of date` or `skipped` (see `agents-file`); with `0` otherwise; and with `1` when tracks cannot be discovered or a track's ADR directory cannot be read.

#### Scenario: Undetermined only
- **WHEN** the only finding is an imported ADR with `revision: 0`
- **THEN** the exit code is `2`

#### Scenario: Available only
- **WHEN** an on-demand track has only `available` and `unchanged` ADRs, and nothing else is pending
- **THEN** the exit code is `0`

#### Scenario: Missing track ADR directory
- **WHEN** a track declares `"adr": "docs/adr"` but that directory does not exist in the installed package
- **THEN** standard error names the track and the directory
- **AND** the exit code is `1`

#### Scenario: Only the instructions block is stale
- **WHEN** every ADR is unchanged and the `AGENTS.md` block is out of date
- **THEN** the exit code is `2`

#### Scenario: Check only
- **WHEN** the only finding is a `check` ADR
- **THEN** the exit code is `2`

#### Scenario: Instructions only
- **WHEN** the only finding is an `instructions` ADR
- **THEN** the exit code is `2`

#### Scenario: Unresolved supersedes only
- **WHEN** the only finding is a `supersedes:` entry that designates no ADR
- **THEN** the exit code is `2`

#### Scenario: Carried only
- **WHEN** the only finding is a `carried` ADR whose check line and instructions lines are the track's
- **THEN** the exit code is `0`

#### Scenario: Carried with a new check
- **WHEN** the only finding is a `carried` ADR whose track ships another check line
- **THEN** the exit code is `2`

### Requirement: Unchanged ADRs in the full listing
With `--all`, each `unchanged` or `available` ADR SHALL get a line too, so that every ADR of a track has one, sorted by name whatever its category.

#### Scenario: Unchanged ADRs are listed
- **WHEN** track `platform` ships `SDR-0001.md` and `SDR-0002.md`, both unchanged and `accepted` in the repository, and `ontrack plan --all` runs
- **THEN** the output is `platform: 2 unchanged`, then `  unchanged     accepted    SDR-0001` and `  unchanged     accepted    SDR-0002`, each followed by the ADR's title when it has one

#### Scenario: Available ADRs are listed
- **WHEN** on-demand track `platform` ships `SDR-0003.md`, of which the repository has no copy, and `ontrack plan --all` runs
- **THEN** the output holds `  available     -           SDR-0003`

#### Scenario: Categories are interleaved by name
- **WHEN** `SDR-0001` is unchanged, `SDR-0002` is revised from 1 to 2 and `SDR-0003` is unchanged, all three `accepted`, and `ontrack plan --all` runs
- **THEN** the ADR lines come in the order `SDR-0001`, `SDR-0002`, `SDR-0003`
- **AND** the `SDR-0002` line starts with `  revised       accepted    SDR-0002` and ends with `(revision 1 → 2)`

### Requirement: Which shared keys are reported
An ADR whose copy the repository `rejected` SHALL be left out, and so SHALL an `available` ADR. A key SHALL be left out when every ADR that declares it is `accepted` in the repository. A `new` ADR counts.

#### Scenario: One copy rejected
- **WHEN** both declare `forge.vendor`, and the repository rejected one of them
- **THEN** no line names `forge.vendor`

#### Scenario: One ADR available
- **WHEN** both declare `forge.vendor`, and one of them is `available`
- **THEN** no line names `forge.vendor`

#### Scenario: Both accepted
- **WHEN** both declare `forge.vendor` and the repository accepted both
- **THEN** no line names `forge.vendor`
