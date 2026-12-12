## MODIFIED Requirements

### Requirement: Track ADR categories
Each track ADR SHALL be classified as:
- `new` when it has no local copy;
- `revised` when its local copy is `stale` against it (see `adr-revision`), unless it is `carried`;
- `carried` when its local copy is `stale` against it, has `status: accepted`, and holds the same trait keys as the track's copy (see `adr-revision`, "Same trait keys");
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
Step 1 SHALL be `<alias>: <counts>`, with counts in the order revised, carried, new, removed, undetermined, unreadable, check, instructions, unchanged, zero counts omitted except `unchanged`.

#### Scenario: Nothing to do
- **WHEN** every ADR of track `platform` is up to date, nothing needs to move, and the `AGENTS.md` instructions block is current
- **THEN** the output is exactly `platform: 14 unchanged`
- **AND** the exit code is `0`

#### Scenario: Mixed track
- **WHEN** track `platform` has 2 revised ADRs, 1 new one and 11 unchanged
- **THEN** the first line is `platform: 2 revised, 1 new, 11 unchanged`, followed by the three indented ADR lines

### Requirement: ADR lines
Step 2 SHALL be one line per ADR that is not `unchanged`, sorted by name: two spaces, the category left-aligned in a 12-character column, two spaces, the file name without `.md`, then two spaces and the ADR's title when it has one and the file name carries no slug after its number, as `ADR-0006-commits` does (see `adr-revision`); for `revised` and `carried`, followed by ` (revision <local> → <upstream>)`.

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

#### Scenario: Carried ADR
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2
- **THEN** the ADR line is `  carried       ADR-0006-commits (revision 1 → 2)`

### Requirement: Check lines after an ADR line
Step 3 SHALL start, after a `check`, `instructions` or `carried` ADR's line and when the check lines differ, with: when the local copy has a check line, four spaces, `- ` and that line; then, when the track has a check line, four spaces, `+ ` and that line.

#### Scenario: Check changed upstream
- **WHEN** track `trivoallan` ships 14 ADRs, 13 unchanged, and `ADR-0006-commits` is `check` with a local line `check: exit 0` and a track line `check: npx commitlint --last`
- **THEN** the output is `trivoallan: 1 check, 13 unchanged`, then `  check         ADR-0006-commits`, then `    - check: exit 0`, then `    + check: npx commitlint --last`

#### Scenario: Check added upstream
- **WHEN** a `check` ADR's local copy has no check line and the track ships `check: exit 0`
- **THEN** its ADR line is followed by `    + check: exit 0` only

#### Scenario: Check removed upstream
- **WHEN** a `check` ADR's local copy holds `check: exit 0` and the track has no check line
- **THEN** its ADR line is followed by `    - check: exit 0` only

#### Scenario: Check changed in a carried revision
- **WHEN** `ADR-0006-commits` is `carried`, with a local line `check: exit 0` and a track line `check: exit 1`
- **THEN** its ADR line is followed by `    - check: exit 0`, then `    + check: exit 1`

### Requirement: Instructions lines after an ADR line
Step 3 SHALL then hold, after a `check`, `instructions`, `revised` or `carried` ADR's line and when the instructions lines differ: four spaces, `- ` and the instruction for each instruction of the local copy, in order; then four spaces, `+ ` and the instruction for each instruction of the track, in order. Instructions are read as in `instructions`, "Instruction items", whatever the ADR's status. A `revised` ADR's line is followed by its instructions lines only, never by check lines.

#### Scenario: Instructions changed upstream
- **WHEN** track `engineering` ships 27 ADRs, 26 unchanged, and `ADR-0002-localization` (title `Localization`) is `instructions` with the local instruction `Write in French.` and the track's instructions `Write in French from the first draft.` and `Restate the idea.`
- **THEN** the output is `engineering: 1 instructions, 26 unchanged`, then `  instructions  ADR-0002-localization  Localization`, then `    - Write in French.`, then `    + Write in French from the first draft.`, then `    + Restate the idea.`

#### Scenario: Check and instructions changed upstream
- **WHEN** a `check` ADR's local copy holds `check: exit 0` and the instruction `A.`, and the track ships `check: exit 1` and the instruction `B.`
- **THEN** its ADR line is followed by `    - check: exit 0`, `    + check: exit 1`, `    - A.`, then `    + B.`

#### Scenario: Revised with new instructions
- **WHEN** `ADR-0006-commits` has `revision: 1`, `check: exit 0` and the instruction `A.`, and the track ships `revision: 2`, `check: exit 1` and the instructions `A.` and `B.`
- **THEN** its line `  revised       ADR-0006-commits (revision 1 → 2)` is followed by `    - A.`, `    + A.`, then `    + B.`, and by no check line

#### Scenario: Revised with the same instructions
- **WHEN** `ADR-0006-commits` has `revision: 1` and the instruction `A.`, and the track ships `revision: 2` and the instruction `A.`
- **THEN** its `revised` line is followed by no `- ` or `+ ` line

### Requirement: Exit code
`plan` SHALL exit with `2` when any track has a `new`, `revised`, `removed`, `undetermined`, `unreadable`, `check` or `instructions` ADR, a `carried` ADR whose check line or instructions lines differ from the track's, or a migration, or when a `supersedes:` entry designates no ADR, or when the `AGENTS.md` instructions block is `missing`, `out of date` or `skipped` (see `agents-file`); with `0` otherwise; and with `1` when tracks cannot be discovered or a track's ADR directory cannot be read.

#### Scenario: Undetermined only
- **WHEN** the only finding is an imported ADR with `revision: 0`
- **THEN** the exit code is `2`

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
