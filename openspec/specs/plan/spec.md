# plan Specification

## Purpose

`ontrack plan` tells a downstream repository, per track, which inherited ADRs need a human (new, revised, removed, undetermined, unreadable, or waiting to move out of a flat layout), without modifying anything.

## Requirements

### Requirement: Read-only and offline
`ontrack plan` MUST NOT create, modify or delete any file, and MUST NOT make any network call. It reads the repository's `package.json`, `node_modules`, `docs/adr/`, and the root `AGENTS.md`, `CLAUDE.md` and `CLAUDE.local.md` only.

#### Scenario: Tree unchanged
- **WHEN** `ontrack plan` runs on a repository with revised, new and flat-layout ADRs
- **THEN** every file under the repository is byte-identical before and after, and no file was added or removed

### Requirement: Track ADRs and their local copy
For each track, the track's ADRs SHALL be the `*.md` files placed directly in its ADR directory. An ADR is identified by its file name. Its local copy SHALL be `docs/adr/<alias>/<file>` when it exists, otherwise `docs/adr/<file>` (historical flat layout) when that exists, otherwise there is none.

#### Scenario: Namespaced copy wins over a flat one
- **WHEN** both `docs/adr/platform/SDR-0006.md` and `docs/adr/SDR-0006.md` exist for track `platform`
- **THEN** the namespaced copy is compared, and `SDR-0006.md` is not part of a migration

#### Scenario: Subdirectories are ignored
- **WHEN** the track's ADR directory holds `templates/example.md`
- **THEN** `example` is not a track ADR

### Requirement: Track ADR categories
Each track ADR SHALL be classified as:
- `new` when it has no local copy, unless `available`;
- `revised` when its local copy is `stale` against it (see `adr-revision`), unless `carried`;
- `carried` when its local copy is `stale` against it, has `status: accepted`, holds the same trait keys (see `adr-revision`), and the track asks for no new ruling;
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

### Requirement: Categories of an up-to-date copy
A track ADR whose local copy is `up-to-date` SHALL be classified as:
- `check` when its check line differs from the track's;
- `instructions` when both check lines are the same, and its instructions lines differ from the track's;
- `unchanged` when both check lines are the same and both copies hold the same instructions lines.

#### Scenario: Check added upstream
- **WHEN** both copies have `revision: 1`, the local copy is `accepted` with filled-in traits and no `check:` line, and the track ships `check: npx commitlint --last`
- **THEN** the ADR is `check`

#### Scenario: Check changed upstream
- **WHEN** both copies have `revision: 1`, the local copy holds `check: exit 0` and the track ships `check: exit 1`
- **THEN** the ADR is `check`

#### Scenario: Instructions changed upstream
- **WHEN** both copies have `revision: 1` and the same check line, and one item of the track's instructions differs from the local copy's
- **THEN** the ADR is `instructions`

#### Scenario: Check wins over instructions
- **WHEN** both copies have `revision: 1`, and both the check line and the instructions lines differ from the track's
- **THEN** the ADR is `check`

### Requirement: Check line of an ADR
An ADR's check line SHALL be the first line of its recognized frontmatter (see `adr-revision`) that starts with `check:` at column zero, without its trailing whitespace. An ADR without such a line has no check line. Two check lines are the same when both are absent or both are present and equal.

#### Scenario: Check removed upstream
- **WHEN** both copies have `revision: 1`, the local copy holds `check: exit 0` and the track ships no `check:` line
- **THEN** the ADR is `check`

#### Scenario: Same check, different ruling
- **WHEN** both copies have `revision: 1` and `check: exit 0`, and the local copy has `status: accepted` where the track has `status: proposed`
- **THEN** the ADR is `unchanged`

#### Scenario: A check line in the body is not one
- **WHEN** both copies have `revision: 1`, neither frontmatter has a `check:` line, and the track's body shows `check: exit 0` in an example
- **THEN** the ADR is `unchanged`

### Requirement: Instructions lines of an ADR
An ADR's instructions lines SHALL be the first line of its recognized frontmatter that starts with `instructions:` at column zero, followed by the item lines read with it (see `instructions`, "Instruction items"), each without its trailing whitespace. An ADR without such a line has no instructions lines. Two copies hold the same instructions lines when both are absent, or when both are present and hold the same lines in the same order. They are compared whatever the ADR's status.

#### Scenario: Instructions added upstream
- **WHEN** both copies have `revision: 1` and the same check line, the local copy has no `instructions:` line, and the track ships `instructions:` with one item
- **THEN** the ADR is `instructions`

### Requirement: Removed ADRs
Each `*.md` file in `docs/adr/<alias>/` that the track no longer ships SHALL be classified as `removed`.

#### Scenario: Shipped no more
- **WHEN** `docs/adr/platform/SDR-0012.md` exists and track `platform` no longer ships it
- **THEN** `SDR-0012` is `removed`

### Requirement: Own ADRs are not classified
The `*.md` files of `docs/adr/local/` are the repository's own ADRs and SHALL be ignored.

#### Scenario: The repository's own ADR
- **WHEN** `docs/adr/local/0001-use-postgres.md` exists
- **THEN** it appears nowhere in the output

### Requirement: Own ADRs in a historical layout
Files directly under `docs/adr/` that match no track ADR are own ADRs in a historical layout: they SHALL NOT be classified, and are reported as a migration (see Migration of own ADRs).

#### Scenario: Own ADR in the historical layout
- **WHEN** `docs/adr/0001-use-postgres.md` exists and no track ships that file
- **THEN** it carries no category and appears only in the migration to `docs/adr/local/`

### Requirement: Flat-layout migration
When at least one track ADR's local copy is a flat-layout file, `plan` SHALL report a migration for that track: one summary line, then one indented line per file, sorted by name.

#### Scenario: Historical downstream repository
- **WHEN** `docs/adr/SDR-0006.md` and `docs/adr/SDR-0010.md` match ADRs shipped by track `platform`, and `docs/adr/platform/` does not exist
- **THEN** the output holds `migration: 2 files docs/adr/ → docs/adr/platform/`, then `  move          SDR-0006.md` and `  move          SDR-0010.md`

### Requirement: Output steps
The output SHALL hold, per track, tracks sorted by alias, these steps in this order:
1. the summary line, then the line of "Meaning of available", if any;
2. the ADR lines;
3. the `- ` and `+ ` lines after an ADR's line, when it has some;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the lines of "Subscribed domain no ADR declares", if any;
7. the lines of "Unknown requirement", if any;
8. the lines of "Invalid rule_again entry", if any;
9. the line of "Visibility line", if any.

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

#### Scenario: The published example
- **WHEN** track `platform` has ADR-0006 and ADR-0010 revised, ADR-0015 new and three unchanged, and five files to migrate
- **THEN** the output is `test/fixtures/plan/output.txt`, byte for byte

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

### Requirement: Title of an ADR line
The title of an ADR line SHALL be read from the track's copy, or from the local copy for a `removed` ADR.

#### Scenario: Removed ADR keeps a title
- **WHEN** `docs/adr/platform/SDR-0012.md` has `title: Hosting` and track `platform` no longer ships it
- **THEN** the ADR line is `  removed       SDR-0012  Hosting`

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

### Requirement: Rename line
Step 4 SHALL be the rename line, when there is one: `rename: docs/adr/<old>/ → docs/adr/<alias>/`.

#### Scenario: Rename line
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, with one `new` ADR
- **THEN** the output is `engineering: 1 new, 26 unchanged`, the `new` line, then `rename: docs/adr/trivoallan/ → docs/adr/engineering/`

### Requirement: Migration lines
Step 5 SHALL be the migration lines, when there are any: `migration: <n> file(s) docs/adr/ → docs/adr/<alias>/`, then one line per file laid out like an ADR line, with `move` as the category and the full file name.

#### Scenario: One file to move
- **WHEN** `docs/adr/SDR-0006.md` is the only file that matches an ADR shipped by track `platform`, and `docs/adr/platform/` does not exist
- **THEN** the output holds `migration: 1 file docs/adr/ → docs/adr/platform/`, then `  move          SDR-0006.md`

### Requirement: Output without a track
When the repository has no track, `plan` SHALL print `no track found`, and SHALL write to stderr `optional: a track can rule conventions for this repository, for instance the public engineering track`, then `  npm i -D @trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`; standard output and the exit code are what they are without it.

#### Scenario: No track
- **WHEN** the repository has no dependency carrying an `ontrack` key
- **THEN** the output starts with `no track found`
- **AND** stderr reads `optional: a track can rule conventions for this repository, for instance the public engineering track`, then `  npm i -D @trivoallan/ontrack-engineering` and `  other tracks: https://trivoallan.github.io/ontrack/find-a-track/`
- **AND** the exit code is `0` when the repository has no ADR of its own

### Requirement: AGENTS.md lines after the tracks
After the track lines, `plan` SHALL print the `AGENTS.md` lines described in `agents-file`, when there are any.

#### Scenario: Instructions block out of date
- **WHEN** every ADR of track `platform` is up to date and the `AGENTS.md` instructions block is out of date
- **THEN** the output is `platform: 14 unchanged`, then `AGENTS.md: instructions block out of date`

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

### Requirement: Full listing option
`ontrack plan` SHALL accept an `--all` option. Without it, the output SHALL be exactly what the `Output steps` requirement and the requirements of its steps describe.

#### Scenario: Output without the option is untouched
- **WHEN** `ontrack plan` runs without `--all` on a track with revised, new and unchanged ADRs
- **THEN** the output has no line for an unchanged ADR and no status column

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

### Requirement: Status column
With `--all`, every ADR line SHALL carry a status column between the category and the file name: two spaces, the category left-aligned in a 12-character column, two spaces, the status left-aligned in a 10-character column, two spaces, then the file name and what follows it as without `--all`.

#### Scenario: Revised ADR with its status
- **WHEN** track `platform` ships `SDR-0006.md` with `title: Commits` and `revision: 2`, the local copy has `revision: 1` and `status: accepted`, and `ontrack plan --all` runs
- **THEN** the ADR line is `  revised       accepted    SDR-0006  Commits (revision 1 → 2)`

### Requirement: Lines the full listing leaves alone
The summary line, the `- ` and `+ ` lines under a `check` or `instructions` ADR, the migration lines and the `AGENTS.md` lines SHALL be the same with and without `--all`.

#### Scenario: Check lines keep their place
- **WHEN** `ADR-0006-commits` is `check` and `accepted`, and `ontrack plan --all` runs
- **THEN** its line is `  check         accepted    ADR-0006-commits`, followed by the same `- ` and `+ ` lines as without `--all`

#### Scenario: Instructions lines keep their place
- **WHEN** `ADR-0002-localization` is `instructions` and `accepted`, and `ontrack plan --all` runs
- **THEN** its line is `  instructions  accepted    ADR-0002-localization`, followed by its title and then by the same `- ` and `+ ` lines as without `--all`

### Requirement: No trailing spaces in the full listing
With `--all`, a line SHALL NOT end with spaces.

#### Scenario: New ADR without a title
- **WHEN** a track ships `SDR-0001.md`, which has neither a `title:` key nor a `# ` heading, the repository has no copy of it, and `ontrack plan --all` runs
- **THEN** its line is `  new           -           SDR-0001`, with no trailing spaces

### Requirement: Status of an ADR
The status of an ADR SHALL be the value of the first column-zero `status:` line in the recognized frontmatter (see `adr-revision`) of the repository's copy, without surrounding whitespace and without a trailing ` # comment`. The track's copy SHALL NOT be read for it. The status SHALL be `-` when the ADR has no local copy, when the copy's frontmatter is not recognized, or when it has no `status:` line or an empty one.

#### Scenario: Rejected ADR
- **WHEN** `docs/adr/trivoallan/ADR-0013-frontend.md` has `status: rejected` and is unchanged, and `ontrack plan --all` runs
- **THEN** its line is `  unchanged     rejected    ADR-0013-frontend`

#### Scenario: Local status, not the track's
- **WHEN** the local copy has `status: accepted` and the track ships the same ADR with `status: proposed`
- **THEN** the status is `accepted`

#### Scenario: Trailing comment
- **WHEN** the local copy holds `status: accepted     # proposed as shipped; accepted or rejected once ruled`
- **THEN** the status is `accepted`

#### Scenario: New ADR has no status
- **WHEN** a track ships an ADR the repository has no copy of, and `ontrack plan --all` runs
- **THEN** its line starts with `  new           -           `

#### Scenario: Unreadable copy has no status
- **WHEN** the local copy has no recognizable frontmatter
- **THEN** the ADR is `unreadable` and its status is `-`

#### Scenario: Removed ADR keeps its status
- **WHEN** `docs/adr/platform/SDR-0012.md` has `status: accepted` and track `platform` no longer ships it
- **THEN** its line starts with `  removed       accepted    SDR-0012`

### Requirement: Exit code is independent of the listing
The exit code of `ontrack plan --all` SHALL be the one `ontrack plan` returns on the same repository.

#### Scenario: Nothing to do
- **WHEN** every ADR is unchanged, nothing needs to move, the `AGENTS.md` instructions block is current, and `ontrack plan --all` runs
- **THEN** the exit code is `0`

#### Scenario: Rejected ADR does not change the code
- **WHEN** the only ADR that is not `accepted` is an unchanged `rejected` one
- **THEN** the exit code is `0`

#### Scenario: Pending change
- **WHEN** one ADR is revised and `ontrack plan --all` runs
- **THEN** the exit code is `2`

### Requirement: Migration of own ADRs
When at least one `*.md` file directly under `docs/adr/` matches no track ADR, `plan` SHALL report a migration of the repository's own ADRs: after the lines of every track, the line `migration: <n> file(s) docs/adr/ → docs/adr/local/`, then one line per file laid out like the lines of a track's migration, sorted by name.

#### Scenario: Own ADRs to move
- **WHEN** `docs/adr/ADR-0001-cache.md` and `docs/adr/ADR-0002-queue.md` match no track ADR
- **THEN** the output ends with `migration: 2 files docs/adr/ → docs/adr/local/`, then `  move          ADR-0001-cache.md` and `  move          ADR-0002-queue.md`

#### Scenario: Own ADRs already in place
- **WHEN** every own ADR is in `docs/adr/local/`
- **THEN** the output holds no migration to `docs/adr/local/`

### Requirement: Migration of own ADRs without a track
The migration of the repository's own ADRs SHALL be reported when the repository has no track too, after the line that says so.

#### Scenario: No track
- **WHEN** the repository has no track and `docs/adr/ADR-0001-cache.md` exists
- **THEN** the output holds `migration: 1 file docs/adr/ → docs/adr/local/` and `  move          ADR-0001-cache.md`

### Requirement: Migration of own ADRs and the exit code
The migration of the repository's own ADRs SHALL count toward the exit code as a track's flat-layout migration does.

#### Scenario: Own ADRs to move only
- **WHEN** the only finding is `docs/adr/ADR-0001-cache.md`, which matches no track ADR
- **THEN** the exit code is `2`

### Requirement: Migration of own ADRs in the full listing
`plan --all` SHALL report the migration of the repository's own ADRs the same way as `plan`.

#### Scenario: Own ADRs to move with the option
- **WHEN** `docs/adr/ADR-0001-cache.md` matches no track ADR and `ontrack plan --all` runs
- **THEN** the output holds `migration: 1 file docs/adr/ → docs/adr/local/`, then `  move          ADR-0001-cache.md`

### Requirement: Rename of an orphan folder
`plan` SHALL report a rename for a track when `docs/adr/<alias>/` does not exist and exactly one folder directly under `docs/adr/` is an orphan holding at least one `*.md` file the track ships under the same name. An orphan is a folder that is neither `local` nor the alias of an installed track.

#### Scenario: Alias changed
- **WHEN** the package once installed as `trivoallan` is now installed as `engineering`, `docs/adr/trivoallan/` holds its 26 ADRs, all up to date, and `docs/adr/engineering/` does not exist
- **THEN** the output is `engineering: 26 unchanged`, then `rename: docs/adr/trivoallan/ → docs/adr/engineering/`

#### Scenario: Folder of a track still installed
- **WHEN** `docs/adr/platform/` exists and `platform` is still an installed track
- **THEN** `docs/adr/platform/` is not a rename candidate for any other track

#### Scenario: No shared file
- **WHEN** `docs/adr/archive/` is an orphan folder that holds no file the track ships
- **THEN** no rename is reported, and the track's ADRs are `new`

### Requirement: ADRs classified against the orphan folder
`plan` SHALL then classify the track's ADRs against the copies in the orphan folder, as it would if that folder were `docs/adr/<alias>/`: an ADR of the orphan folder that the track no longer ships is `removed`.

#### Scenario: Rename with a revised ADR
- **WHEN** the same rename is pending and the track ships `ADR-0009-branching.md` at `revision: 2` while `docs/adr/trivoallan/` holds it at `revision: 1`
- **THEN** `ADR-0009-branching` is `revised (revision 1 → 2)`, and the rename line follows the ADR lines

### Requirement: No flat-layout migration from an orphan folder
A flat-layout migration SHALL NOT be reported for a file the orphan folder holds.

#### Scenario: Copy in the orphan folder and at the root
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and both `docs/adr/trivoallan/ADR-0009-branching.md` and `docs/adr/ADR-0009-branching.md` exist
- **THEN** no migration line names `ADR-0009-branching.md`

### Requirement: Rename and the exit code
A rename SHALL count as a pending change for the exit code.

#### Scenario: Alias changed only
- **WHEN** the package once installed as `trivoallan` is now installed as `engineering`, `docs/adr/trivoallan/` holds its 26 ADRs, all up to date, and `docs/adr/engineering/` does not exist
- **THEN** the exit code is `2`

### Requirement: Ambiguous orphan folders
`plan` SHALL fail, with exit code `1` and a message naming the folders and the track, when two orphan folders qualify for the same track; and, naming the folder and the tracks, when one orphan folder qualifies for two tracks.

#### Scenario: Two candidate folders
- **WHEN** `docs/adr/old/` and `docs/adr/older/` are orphan folders that both hold `ADR-0001-record-architecture-decisions.md`, shipped by track `engineering`, which has no folder
- **THEN** `plan` fails with a message naming `docs/adr/old/`, `docs/adr/older/` and `engineering`
- **AND** the exit code is `1`

### Requirement: Unresolved supersedes entries reported
`plan` SHALL report every `supersedes:` entry of an `accepted` ADR under `docs/adr/` that designates no ADR.

#### Scenario: Every entry resolves
- **WHEN** every `supersedes:` entry designates an ADR
- **THEN** `plan` prints no `supersedes:` line

### Requirement: What a supersedes entry designates
An entry SHALL designate the ADRs whose `adr:` identifier, or else file name without `.md`, equals it, in the folder of the ADR that holds it, or in the namespace it names before a `/`.

#### Scenario: An entry with the identifier
- **WHEN** `docs/adr/local/ADR-0002-new.md` is accepted with `supersedes: [ADR-0001]` and `docs/adr/local/ADR-0001-old.md` holds `adr: ADR-0001`
- **THEN** `plan` prints no `supersedes:` line

### Requirement: Unresolved supersedes lines
After the last track, `plan` SHALL print `supersedes: <n> reference(s) to no ADR`, then one line per entry, sorted by reference: two spaces, `unresolved` in a 12-character column, two spaces, the reference of the ADR that holds it, ` supersedes `, and the entry as written. When the ADRs cannot be read, `plan` SHALL print no such line.

#### Scenario: An entry with a slug
- **WHEN** `docs/adr/local/ADR-0002-new.md` is accepted with `supersedes: [ADR-0001-old]` and `docs/adr/local/ADR-0001-old.md` holds `adr: ADR-0001`
- **THEN** `plan` prints `supersedes: 1 reference to no ADR` and `  unresolved    local/ADR-0002-new supersedes ADR-0001-old`
- **AND** the exit code is `2`

### Requirement: Visibility line
When a track's visibility is `private`, step 8 SHALL be one line: `  visibility: private track, public repository` when the repository's visibility is `public`, and `  visibility: private track; declare this repository's visibility in its package.json` when the repository declares none. A `public` or undeclared track, or a `private` repository, SHALL give no visibility line. The line SHALL be printed whether or not the track has other findings, and with or without `--all`.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, every one of its 14 ADRs is up to date, and the repository's `package.json` declares `"visibility": "public"`
- **THEN** the output is `platform: 14 unchanged`, then `  visibility: private track, public repository`

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares no visibility
- **THEN** the track's lines end with `  visibility: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares `"visibility": "private"`
- **THEN** no visibility line is printed

### Requirement: Visibility and the exit code
A `private` track imported into a `public` repository SHALL make `plan` exit with `2`. The visibility line of a repository that declares no visibility SHALL NOT change the exit code.

#### Scenario: Private track, public repository
- **WHEN** the only finding is a track whose visibility is `private`, in a repository whose visibility is `public`
- **THEN** the exit code is `2`

#### Scenario: Private track, undeclared repository
- **WHEN** every ADR is unchanged and the only other line is the visibility line of a `private` track in a repository that declares no visibility
- **THEN** the exit code is `0`

### Requirement: Shared trait keys reported
After the last track, `plan` SHALL report each trait key that ADRs of more than one track declare in their track's copy, a leaf of one being a key path of the other as for `E203`: `traits: <n> key(s) declared by more than one track, rule on them together`, then one line per key, sorted: two spaces, `shared` in the 12-character column, two spaces, the key, ` in `, and the references of the ADRs, sorted and separated by `, `. A track's copy whose traits block is not a valid YAML mapping declares no key.

#### Scenario: Two tracks declare forge.vendor
- **WHEN** `engineering/ADR-0011-forge` and `platform/ADR-0004-forge` are `proposed` and both declare `forge.vendor`
- **THEN** the output ends with `traits: 1 key declared by more than one track, rule on them together`, then `  shared        forge.vendor in engineering/ADR-0011-forge, platform/ADR-0004-forge`

#### Scenario: A key of one track
- **WHEN** two ADRs of track `engineering` declare `ci.tool`, and no other track does
- **THEN** no line names `ci.tool`

#### Scenario: A leaf against a parent key
- **WHEN** an ADR of `engineering` declares `forge` as a leaf and an ADR of `platform` declares `forge.vendor`
- **THEN** the line names `forge`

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

### Requirement: Shared trait keys and the exit code
The shared keys lines SHALL NOT change the exit code.

#### Scenario: Only a shared key
- **WHEN** every ADR is unchanged and one key is shared
- **THEN** `plan` prints the shared key lines and exits with `0`

### Requirement: Track offered as an option
With no track, `plan` and `apply` SHALL offer a track on standard error with a first line that starts with `optional:`, not `next:`, followed by the install command and the link to other tracks.

#### Scenario: No track
- **WHEN** `ontrack plan` runs in a repository with no track
- **THEN** standard error starts with `optional: a track can rule conventions for this repository`

### Requirement: Settled state with no track
When `plan` would print only `no track found`, it SHALL add `local: N ADR(s) of this repository, nothing to change` when the repository holds ADRs, and `AGENTS.md: instructions block up to date` when the block is current.

#### Scenario: One ADR recorded and applied
- **WHEN** `ontrack plan` runs with no track, one ADR and an AGENTS.md block in sync
- **THEN** it prints `no track found`, `local: 1 ADR of this repository, nothing to change` and `AGENTS.md: instructions block up to date`, and exits with `0`

### Requirement: Invalid YAML lines after a revised ADR line
Step 3 SHALL then hold, after a `revised` ADR's line whose local copy is `accepted` and whose trait keys decide the category, one line per copy, the local one first, whose frontmatter cannot be parsed as YAML: four spaces, `! `, the copy's path from the repository root, `: not valid YAML, trait keys not compared: `, and the parser's message with ` (line <n>, column <m>)`, the line counted in the file. These lines SHALL NOT change the category or the exit code.

#### Scenario: An unquoted check line
- **WHEN** `ADR-0006-commits` is revised from 1 to 2, accepted, and its local copy holds `check: node -e 'process.exit(t.commits?.tool ? 0 : 1)'` on line 4
- **THEN** its ADR line is followed by `    ! docs/adr/trivoallan/ADR-0006-commits.md: not valid YAML, trait keys not compared: Nested mappings are not allowed in compact mappings (line 4, column 8)`

#### Scenario: The same check, quoted
- **WHEN** both copies hold that check line wrapped in double quotes, and the revision changes no trait key
- **THEN** the ADR is `carried` and no `! ` line is printed

#### Scenario: A revision that asks for a new ruling
- **WHEN** a copy is not valid YAML, and a revision after the local one asks for a new ruling
- **THEN** no `! ` line is printed, since correcting the copy would not carry the ruling over

### Requirement: Exit code explained
When `plan` exits with `2` in its text form, the last line on standard error SHALL say that the changes listed are pending and that this is not a failure. The `--json` output SHALL NOT carry it.

#### Scenario: Changes pending
- **WHEN** `ontrack plan` finds a change to make
- **THEN** it exits with `2`
- **AND** standard error ends with `exit code 2: the changes listed above are pending, this is not a failure`

#### Scenario: Nothing to change
- **WHEN** `ontrack plan` finds nothing to change
- **THEN** it exits with `0` and writes no such line

### Requirement: Run in a track's own directory
When the repository has no track and its `package.json` has a `name` and an `ontrack` key with `adr`, `plan` SHALL write on standard error, in place of the track offer, `this directory is the track <name>: plan and apply run in a repository that installs it, for instance one next to it`, then the `npm i -D <name>@file:../<directory>` and `npx ontrack plan` lines that `init --track` prints. In the command, `<name>` SHALL be the package name, or the declared `ontrack.namespace` when that is not the package name without its scope.

#### Scenario: Right after init --track
- **WHEN** `ontrack plan` runs in the directory `init --track` created for `@acme/platform-track`
- **THEN** standard output is `no track found`
- **AND** standard error names the track and holds `npm i -D @acme/platform-track@file:../<directory>`

### Requirement: Cause of an undetermined ADR
Under an `undetermined` ADR line, `plan` SHALL print one line: four spaces, `! `, then which copy has no usable revision. When the track's copy has a revision above `0`, the line SHALL say the repository's copy has none and that `apply --confirm <name>` gives it that revision. Otherwise, it SHALL say the track's author adds one.

#### Scenario: The track's copy has no revision
- **WHEN** the track ships an ADR with no `revision:` and the repository has a copy
- **THEN** the line under it reads `    ! the track's copy has no usable revision: its author adds one, revision: 1 for a first version`

#### Scenario: The repository's copy has no revision
- **WHEN** the track's copy has `revision: 1` and the repository's copy `A` has none
- **THEN** the line under it reads `    ! your copy has no revision: if your ruling still holds, apply --confirm A gives it revision 1`

### Requirement: Confirm command
When an `undetermined` ADR's track copy has a revision above `0`, `plan` SHALL write on standard error `next: <n> undetermined ADR(s): confirm each ruling that still holds`, then one `  npx ontrack apply --confirm <name>` line per ADR, in the canonical command form.

#### Scenario: One ADR to confirm
- **WHEN** `ontrack plan` finds `A` undetermined and the track's copy has `revision: 2`
- **THEN** standard error holds `  npx -p @trivoallan/ontrack ontrack apply --confirm A`

### Requirement: Decisions to re-read reported
After the last track, `plan` SHALL report each decision in force that supersedes a revised ADR (see `review`, "Decisions to re-read"): `reread: <n> decision(s) superseding a revised ADR, to re-read against the revision`, then one line per decision: two spaces, `reread` in the 12-character column, two spaces, the reference of the decision, ` supersedes `, and the reference of the revised ADR. The ADR keeps its `revised` line. When the ADRs cannot be read, `plan` SHALL print no such line.

#### Scenario: A superseded ADR is revised
- **WHEN** `trivoallan/ADR-0012-delivery` is revised, and `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** the output holds `reread: 1 decision superseding a revised ADR, to re-read against the revision`, then `  reread        local/ADR-0001-deliver-by-hand supersedes trivoallan/ADR-0012-delivery`, and the exit code is `2`

#### Scenario: No decision supersedes it
- **WHEN** no `accepted` ADR supersedes a revised ADR
- **THEN** `plan` prints no `reread` line

### Requirement: ADRs not selected
An ADR of an on-demand track (see `tracks`) SHALL be `available` when it has no local copy and the track's copy does not have `status: accepted`, nor a domain the repository subscribes to (see `adr-revision`, "Reading the domain"), and no selected ADR requires it (see "ADRs selected by a requirement").

#### Scenario: Not selected in an on-demand track
- **WHEN** track `platform` is on-demand and ships `SDR-0006.md` as `proposed`, and the repository has no copy
- **THEN** the ADR is `available`

#### Scenario: Shipped accepted by an on-demand track
- **WHEN** track `platform` is on-demand and ships `SDR-0001.md` as `accepted`, and the repository has no copy
- **THEN** the ADR is `new`

#### Scenario: Held in an on-demand track
- **WHEN** track `platform` is on-demand and ships `revision: 2` of an ADR whose local copy, accepted or not, has `revision: 1` and other trait keys
- **THEN** the ADR is `revised`

#### Scenario: In a subscribed domain
- **WHEN** the repository subscribes to domain `quality` of on-demand track `platform`, which ships `SDR-0006.md` as `proposed` with `domain: quality`, and the repository has no copy
- **THEN** the ADR is `new`

#### Scenario: Added to a subscribed domain by a later release
- **WHEN** the repository holds every ADR of its subscribed domain `quality`, and a later release of the track ships one more
- **THEN** that ADR is `new`

#### Scenario: In another domain, or in none
- **WHEN** the repository subscribes to domain `quality` only, and has no copy of an ADR shipped as `proposed` with `domain: security`, nor of one with no domain
- **THEN** both are `available`

### Requirement: Domain of an available ADR
With `--all`, the line of an `available` ADR whose track's copy declares a domain SHALL end with ` (domain: <domain>)`. No other ADR line SHALL carry one.

#### Scenario: One ADR with a domain, one without
- **WHEN** on-demand track `platform` ships `ADR-0001-a.md` with `domain: quality` and `ADR-0002-b.md` with none, both `available`, and `ontrack plan --all` runs
- **THEN** the output holds `  available     -           ADR-0001-a (domain: quality)`, then `  available     -           ADR-0002-b`

### Requirement: Subscribed domain no ADR declares
For each domain the repository subscribes to that no ADR of the track declares, step 6 SHALL be one line: `  domain: no ADR of the track declares "<domain>"; use one of <domains>, or remove it`, the track's domains sorted and separated by `, `. When the track's ADRs declare no domain, the line SHALL end with `it declares no domain, remove it` instead. Names SHALL be compared as written, case included. Such a domain SHALL make `plan` exit with `2`.

#### Scenario: A misspelled domain
- **WHEN** the repository subscribes to `qualty`, and the ADRs of track `platform` declare `quality` and `security`
- **THEN** the track's lines hold `  domain: no ADR of the track declares "qualty"; use one of quality, security, or remove it`
- **AND** the exit code is `2`

#### Scenario: A track without domains
- **WHEN** the repository subscribes to `quality`, and no ADR of the track declares a domain
- **THEN** the line ends with `it declares no domain, remove it`

### Requirement: ADRs selected by a requirement
An ADR of an on-demand track that has no local copy SHALL be `new` when a selected ADR of the track requires it, directly or through other ADRs, in the track's copies (see `adr-revision`, "Reading the requirements"). An ADR is selected when it is `new`, or when the repository holds a copy that is not `rejected`. A `rejected` copy SHALL select nothing. ADRs that require each other SHALL be classified as any other.

#### Scenario: Across domains
- **WHEN** the repository subscribes to domain `quality`, whose `A.md` requires `B` of domain `security`, which requires `C` of no domain, and holds none of them
- **THEN** the three ADRs are `new`

#### Scenario: A cycle
- **WHEN** `A.md` and `B.md` require each other, and the repository subscribes to the domain of `A.md` only
- **THEN** both are `new`

#### Scenario: Required by a held ADR
- **WHEN** the repository holds `A.md` as `accepted`, and a later release of the track makes it require `B`, which the repository does not hold
- **THEN** `B` is `new`

#### Scenario: Required by a rejected ADR
- **WHEN** the repository holds `A.md` as `rejected`, and `A.md` alone requires `B`, which the repository does not hold
- **THEN** `B` is `available`

### Requirement: Requiring ADR of a new ADR
The line of a `new` ADR that only a requirement selects SHALL end with ` (required by <name>)`, the file name without `.md` of an ADR that requires it. No other line of step 2 SHALL carry one.

#### Scenario: Two requirements, one in the subscribed domain
- **WHEN** `ADR-0001-a` requires `ADR-0002-b` and `ADR-0003-c`, and the repository subscribes to the domain of `ADR-0001-a` and `ADR-0003-c`
- **THEN** the lines are `  new           ADR-0001-a`, `  new           ADR-0002-b (required by ADR-0001-a)` and `  new           ADR-0003-c`

### Requirement: Unknown requirement
For each unknown entry of a `requires:` key in the track's copies, step 7 SHALL be one line: `  requires: <name> requires "<entry>", which designates no single ADR of the track: tell its author`, whether or not the ADR that holds it is selected. Such a line SHALL NOT change the exit code.

#### Scenario: An ADR the track does not ship
- **WHEN** `A.md` of track `platform` holds `requires: [ADR-0099]`, no ADR of the track has that name, and nothing else is pending
- **THEN** the track's lines hold `  requires: A requires "ADR-0099", which designates no single ADR of the track: tell its author`
- **AND** the exit code is `0`

### Requirement: Rejected ADR that a decision requires
After the last track, `plan` SHALL report each `rejected` ADR that a decision in force directly requires, as the track's copy of that decision says: `requires: <n> rejected ADR(s) that an accepted one requires, rule on one of them again`, then one line per pair: two spaces, `rejected` in the 12-character column, two spaces, the reference of the rejected ADR, ` required by `, and the reference of the decision. It SHALL leave out a rejected ADR that a decision of the repository supersedes.

#### Scenario: Rejected, and required by an accepted ADR
- **WHEN** `platform/A` is `accepted` and requires `B`, `platform/B` is `rejected`, and nothing else is pending
- **THEN** the output ends with `requires: 1 rejected ADR that an accepted one requires, rule on one of them again`, then `  rejected      platform/B required by platform/A`, and the exit code is `0`

#### Scenario: The requiring ADR is not a decision
- **WHEN** `platform/A` is `proposed`, or a decision of the repository supersedes it
- **THEN** `plan` prints no such line

#### Scenario: The rejected ADR is superseded
- **WHEN** `platform/A` is `accepted` and requires `B`, `platform/B` is `rejected`, and the `accepted` ADR `local/mine` has `supersedes: [platform/B]`
- **THEN** `plan` prints no such line, and `rejectedRequired` is empty in `plan --json`

#### Scenario: The superseding ADR is only proposed
- **WHEN** the ADR that supersedes `platform/B` is `proposed`
- **THEN** `plan` prints the line on `platform/B`

### Requirement: Rejected ADR that a decision requires and the exit code
The lines on rejected ADRs that a decision requires SHALL NOT change the exit code. When the ADRs of the repository cannot be read, `plan` SHALL print none.

#### Scenario: Nothing else pending
- **WHEN** such a line is the only finding
- **THEN** `plan` prints it and exits with `0`

### Requirement: Revision lines after a carried ADR line
Step 3 SHALL end, after a `carried` ADR's line, with one line per revision after the repository's, up to the track's, in order: four spaces, `revision <N>: ` and the text of the track's `Revision <N>:` item, or `the track does not describe it` when its copy has no such item. The items are read as in the prompt `review` prints to rule the ADR again. No other category has these lines, and they MUST NOT change the exit code.

#### Scenario: Revisions described and not
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 4, and the track's copy has an item for the revisions 1, 2, 4 and 5
- **THEN** the output is `test/fixtures/plan/carried.txt`, byte for byte, and the exit code is `0`

#### Scenario: Check line first
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, the track adds `check: exit 1` and describes no revision
- **THEN** its ADR line is followed by `    + check: exit 1`, then `    revision 2: the track does not describe it`

#### Scenario: Revised ADR
- **WHEN** an ADR is `revised` and the track's copy has an item for its new revision
- **THEN** `plan` does not print the item

### Requirement: New ruling asked by the track
The track SHALL be said to ask for a new ruling when a revision after the local one is among those that ask for it (see `adr-revision`, "Reading the revisions that ask for a new ruling"), or when its copy holds an invalid entry of that key.

#### Scenario: A revision that asks for a new ruling
- **WHEN** the local copy has `status: accepted` and `revision: 1`, and the track ships the same trait keys with `revision: 2` and `rule_again: [2]`
- **THEN** the ADR is `revised`

#### Scenario: Several revisions at once
- **WHEN** the local copy has `status: accepted` and `revision: 1`, and the track ships the same trait keys with `revision: 5` and `rule_again: [3]`
- **THEN** the ADR is `revised`

#### Scenario: Already ruled on that revision
- **WHEN** the local copy has `status: accepted` and `revision: 3`, and the track ships the same trait keys with `revision: 4` and `rule_again: [3]`
- **THEN** the ADR is `carried`

#### Scenario: An invalid entry
- **WHEN** the local copy has `status: accepted` and `revision: 1`, and the track ships the same trait keys with `revision: 2` and `rule_again: two`
- **THEN** the ADR is `revised`

### Requirement: New ruling lines after a revised ADR line
Step 3 SHALL hold, after a `revised` ADR's line whose local copy is `accepted`, its `- ` and `+ ` lines first, one line per revision after the local one that asks for a new ruling, in order: four spaces, then `revision <N>: the track asks for a new ruling`.

#### Scenario: Two revisions ask
- **WHEN** `ADR-0006-commits` is ruled on revision 1, and the track ships `revision: 4` and `rule_again: [2, 3]`
- **THEN** its line `  revised       ADR-0006-commits (revision 1 → 4)` is followed by `    revision 2: the track asks for a new ruling`, then `    revision 3: the track asks for a new ruling`
- **AND** the exit code is `2`

### Requirement: Invalid rule_again entry
For each invalid entry of a `rule_again:` key in the track's copies, step 8 SHALL be one line: `  rule_again: <name> lists "<entry>", which is none of its revisions after the first: tell its author`, whatever the category of the ADR. Such a line SHALL NOT itself change the exit code.

#### Scenario: Nothing else pending
- **WHEN** `ADR-0006-commits` is up to date, and the track's copy holds `rule_again: two`
- **THEN** the track's lines hold `  rule_again: ADR-0006-commits lists "two", which is none of its revisions after the first: tell its author`
- **AND** the exit code is `0`

### Requirement: Meaning of available
When at least one ADR is `available`, the summary line of the first track that has one SHALL be followed by this line, printed once per run:

``  available: not imported, nothing to do or to record; `apply` leaves them out, `npx -p @trivoallan/ontrack ontrack add <alias> <adr>` imports one``

The command SHALL follow "Canonical command form" (see `cli`).

#### Scenario: One track has available ADRs
- **WHEN** track `one` is up to date and on-demand track `platform` has one available ADR
- **THEN** the line follows `platform: 1 available, 0 unchanged`, and its command says `add platform <adr>`

#### Scenario: No available ADR
- **WHEN** no ADR is `available`
- **THEN** the output does not hold the line

### Requirement: Track named by the line on available ADRs
In the line of "Meaning of available", `<alias>` SHALL be the track's when it is the only one with available ADRs, and the text `<track>` otherwise.

#### Scenario: Several tracks have available ADRs
- **WHEN** on-demand tracks `one` and `platform` each have an available ADR
- **THEN** the line follows the summary line of `one` only, and its command says `add <track> <adr>`

### Requirement: Reason of an ADR shipped accepted
The line of a `new` ADR that an on-demand track ships with `status: accepted` SHALL end with ` (always imported: the track ships it accepted)`.

#### Scenario: The foundation of an on-demand track
- **WHEN** track `platform` is on-demand and ships `ADR-0001-record` as `accepted`, and the repository has no copy
- **THEN** the line is `  new           ADR-0001-record (always imported: the track ships it accepted)`

#### Scenario: A track that imports everything
- **WHEN** the same track has no entry under `ontrack.import`
- **THEN** the line is `  new           ADR-0001-record`

### Requirement: Import of one ADR offered
When the repository holds no ADR of a track that it does not import on demand, and the track ships several, `plan` SHALL write on standard error, in its text form, ``optional: `apply` imports every ADR of <alias>; `npx -p @trivoallan/ontrack ontrack add <alias> <adr>` imports one``. It SHALL write that line once per run: with several such tracks, `<alias>` SHALL be `a track` in the first place and `<track>` in the second.

#### Scenario: A track just installed
- **WHEN** the repository installs `platform`, which ships three ADRs, holds none, and `ontrack plan` runs
- **THEN** standard error holds ``optional: `apply` imports every ADR of platform; `npx -p @trivoallan/ontrack ontrack add platform <adr>` imports one``

#### Scenario: A track already imported
- **WHEN** the repository holds one ADR of `platform`, and a release ships two more
- **THEN** standard error does not hold the line
