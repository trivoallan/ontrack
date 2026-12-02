## MODIFIED Requirements

### Requirement: Classification
Each track ADR SHALL be classified as:
- `new` when it has no local copy;
- `revised` when its local copy is `stale` against it (see `adr-revision`);
- `undetermined` or `unreadable` when the comparison says so;
- `check` when the local copy is `up-to-date` and its check line differs from the track's;
- `instructions` when the local copy is `up-to-date`, both check lines are the same, and its instructions lines differ from the track's;
- `unchanged` when the local copy is `up-to-date`, both check lines are the same and both copies hold the same instructions lines.

An ADR's check line SHALL be the first line of its recognized frontmatter (see `adr-revision`) that starts with `check:` at column zero, without its trailing whitespace. An ADR without such a line has no check line. Two check lines are the same when both are absent or both are present and equal.

An ADR's instructions lines SHALL be the first line of its recognized frontmatter that starts with `instructions:` at column zero, followed by the item lines read with it (see `instructions`, "Agent instructions"), each without its trailing whitespace. An ADR without such a line has no instructions lines. Two copies hold the same instructions lines when both are absent, or when both are present and hold the same lines in the same order. They are compared whatever the ADR's status.

Each `*.md` file in `docs/adr/<alias>/` that the track no longer ships SHALL be classified as `removed`. The `*.md` files of `docs/adr/local/` are the project's own ADRs and SHALL be ignored. Files directly under `docs/adr/` that match no track ADR are own ADRs in a historical layout: they SHALL NOT be classified, and are reported as a migration (see Own ADRs migration).

#### Scenario: Revised upstream
- **WHEN** the local copy has `revision: 1` and the track ships `revision: 2`
- **THEN** the ADR is `revised`

#### Scenario: Shipped no more
- **WHEN** `docs/adr/platform/SDR-0012.md` exists and track `platform` no longer ships it
- **THEN** `SDR-0012` is `removed`

#### Scenario: Project's own ADR
- **WHEN** `docs/adr/local/0001-use-postgres.md` exists
- **THEN** it appears nowhere in the output

#### Scenario: Own ADR in the historical layout
- **WHEN** `docs/adr/0001-use-postgres.md` exists and no track ships that file
- **THEN** it carries no category and appears only in the migration to `docs/adr/local/`

#### Scenario: Check added upstream
- **WHEN** both copies have `revision: 1`, the local copy is `accepted` with filled-in traits and no `check:` line, and the track ships `check: npx commitlint --last`
- **THEN** the ADR is `check`

#### Scenario: Check changed upstream
- **WHEN** both copies have `revision: 1`, the local copy holds `check: exit 0` and the track ships `check: exit 1`
- **THEN** the ADR is `check`

#### Scenario: Check removed upstream
- **WHEN** both copies have `revision: 1`, the local copy holds `check: exit 0` and the track ships no `check:` line
- **THEN** the ADR is `check`

#### Scenario: Same check, different ruling
- **WHEN** both copies have `revision: 1` and `check: exit 0`, and the local copy has `status: accepted` where the track has `status: proposed`
- **THEN** the ADR is `unchanged`

#### Scenario: Revised wins over check
- **WHEN** the local copy has `revision: 1` and no `check:` line, and the track ships `revision: 2` and `check: exit 0`
- **THEN** the ADR is `revised`, not `check`

#### Scenario: A check line in the body is not one
- **WHEN** both copies have `revision: 1`, neither frontmatter has a `check:` line, and the track's body shows `check: exit 0` in an example
- **THEN** the ADR is `unchanged`

#### Scenario: Instructions added upstream
- **WHEN** both copies have `revision: 1` and the same check line, the local copy has no `instructions:` line, and the track ships `instructions:` with one item
- **THEN** the ADR is `instructions`

#### Scenario: Instructions changed upstream
- **WHEN** both copies have `revision: 1` and the same check line, and one item of the track's instructions differs from the local copy's
- **THEN** the ADR is `instructions`

#### Scenario: Check wins over instructions
- **WHEN** both copies have `revision: 1`, and both the check line and the instructions lines differ from the track's
- **THEN** the ADR is `check`

#### Scenario: Revised wins over instructions
- **WHEN** the local copy has `revision: 1` and no instructions, and the track ships `revision: 2` with instructions
- **THEN** the ADR is `revised`, not `instructions`

### Requirement: Output format
The output SHALL follow the contract in the commands reference, `docs/commands.md`, per track, tracks sorted by alias:
1. `<alias>: <counts>`, with counts in the order revised, new, removed, undetermined, unreadable, check, instructions, unchanged, zero counts omitted except `unchanged`;
2. one line per ADR that is not `unchanged`, sorted by name: two spaces, the category left-aligned in a 12-character column, two spaces, the file name without `.md`, then two spaces and the ADR's title when it has one (see `adr-revision`); for `revised`, followed by ` (revision <local> → <upstream>)`. The title SHALL be read from the track's copy, or from the local copy for a `removed` ADR;
3. after a `check` or `instructions` ADR's line:
   - when the check lines differ: when the local copy has a check line, four spaces, `- ` and that line; then, when the track has a check line, four spaces, `+ ` and that line;
   - then, when the instructions lines differ: four spaces, `- ` and the instruction for each instruction of the local copy, in order; then four spaces, `+ ` and the instruction for each instruction of the track, in order. Instructions are read as in `instructions`, "Agent instructions", whatever the ADR's status;
4. the rename line, when there is one: `rename: docs/adr/<old>/ → docs/adr/<alias>/`;
5. the migration lines, when there are any: `migration: <n> file(s) docs/adr/ → docs/adr/<alias>/`, then one line per file laid out like an ADR line, with `move` as the category and the full file name.

When the project has no track, `plan` SHALL print `no track found`, and SHALL write to stderr `next: install a track`, then `  npm i -D <alias>@npm:<track-package>`; standard output and the exit code are what they are without it. After the track lines, `plan` SHALL print the `AGENTS.md` lines described in `agents-file`, when there are any.

#### Scenario: Nothing to do
- **WHEN** every ADR of track `platform` is up to date, nothing needs to move, and the `AGENTS.md` instructions block is current
- **THEN** the output is exactly `platform: 14 unchanged`
- **AND** the exit code is `0`

#### Scenario: Mixed track
- **WHEN** track `platform` has 2 revised ADRs, 1 new one and 11 unchanged
- **THEN** the first line is `platform: 2 revised, 1 new, 11 unchanged`, followed by the three indented ADR lines

#### Scenario: No track
- **WHEN** the project has no dependency carrying an `ontrack` key
- **THEN** the output starts with `no track found`
- **AND** stderr reads `next: install a track`, then `  npm i -D <alias>@npm:<track-package>`
- **AND** the exit code is `0` when the project has no ADR of its own

#### Scenario: New ADR with its title
- **WHEN** track `trivoallan` ships `ADR-0001.md` whose first heading is `# ADR-0001: Record significant decisions as ADRs`, and the project has no copy
- **THEN** the ADR line is `  new           ADR-0001  Record significant decisions as ADRs`

#### Scenario: Revised ADR with its title
- **WHEN** track `platform` ships `SDR-0006.md` with `title: Commits` and `revision: 2`, and the local copy has `revision: 1`
- **THEN** the ADR line is `  revised       SDR-0006  Commits (revision 1 → 2)`

#### Scenario: Removed ADR keeps a title
- **WHEN** `docs/adr/platform/SDR-0012.md` has `title: Hosting` and track `platform` no longer ships it
- **THEN** the ADR line is `  removed       SDR-0012  Hosting`

#### Scenario: ADR without a title
- **WHEN** a new ADR has neither a `title:` key nor a `# ` heading
- **THEN** its line ends with its name, with no trailing spaces

#### Scenario: Check changed upstream
- **WHEN** track `trivoallan` ships 14 ADRs, 13 unchanged, and `ADR-0006-commits` is `check` with a local line `check: exit 0` and a track line `check: npx commitlint --last`
- **THEN** the output is `trivoallan: 1 check, 13 unchanged`, then `  check         ADR-0006-commits`, then `    - check: exit 0`, then `    + check: npx commitlint --last`

#### Scenario: Check added upstream
- **WHEN** a `check` ADR's local copy has no check line and the track ships `check: exit 0`
- **THEN** its ADR line is followed by `    + check: exit 0` only

#### Scenario: Check removed upstream
- **WHEN** a `check` ADR's local copy holds `check: exit 0` and the track has no check line
- **THEN** its ADR line is followed by `    - check: exit 0` only

#### Scenario: Instructions changed upstream
- **WHEN** track `engineering` ships 27 ADRs, 26 unchanged, and `ADR-0002-localization` (title `Localization`) is `instructions` with the local instruction `Write in French.` and the track's instructions `Write in French from the first draft.` and `Restate the idea.`
- **THEN** the output is `engineering: 1 instructions, 26 unchanged`, then `  instructions  ADR-0002-localization  Localization`, then `    - Write in French.`, then `    + Write in French from the first draft.`, then `    + Restate the idea.`

#### Scenario: Check and instructions changed upstream
- **WHEN** a `check` ADR's local copy holds `check: exit 0` and the instruction `A.`, and the track ships `check: exit 1` and the instruction `B.`
- **THEN** its ADR line is followed by `    - check: exit 0`, `    + check: exit 1`, `    - A.`, then `    + B.`

#### Scenario: Rename line
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, with one `new` ADR
- **THEN** the output is `engineering: 1 new, 26 unchanged`, the `new` line, then `rename: docs/adr/trivoallan/ → docs/adr/engineering/`

### Requirement: Exit code
`plan` SHALL exit with `2` when any track has a `new`, `revised`, `removed`, `undetermined`, `unreadable`, `check` or `instructions` ADR, or a migration, or when a `supersedes:` entry designates no ADR, or when the `AGENTS.md` instructions block is `missing`, `out of date` or `skipped` (see `agents-file`); with `0` otherwise; and with `1` when tracks cannot be discovered or a track's ADR directory cannot be read.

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

### Requirement: Full listing
`ontrack plan` SHALL accept an `--all` option. Without it, the output SHALL be exactly what the `Output format` requirement describes. With it, the output SHALL differ in two ways only:

1. each `unchanged` ADR gets a line too, so that every ADR of a track has one, sorted by name whatever its category;
2. every ADR line carries a status column between the category and the file name: two spaces, the category left-aligned in a 12-character column, two spaces, the status left-aligned in a 10-character column, two spaces, then the file name and what follows it as in `Output format`.

The summary line, the `- ` and `+ ` lines under a `check` or `instructions` ADR, the migration lines and the `AGENTS.md` lines SHALL be the same with and without `--all`. A line SHALL NOT end with spaces.

#### Scenario: Unchanged ADRs are listed
- **WHEN** track `platform` ships `SDR-0001.md` and `SDR-0002.md`, both unchanged and `accepted` in the repository, and `ontrack plan --all` runs
- **THEN** the output is `platform: 2 unchanged`, then `  unchanged     accepted    SDR-0001` and `  unchanged     accepted    SDR-0002`, each followed by the ADR's title when it has one

#### Scenario: Categories are interleaved by name
- **WHEN** `SDR-0001` is unchanged, `SDR-0002` is revised from 1 to 2 and `SDR-0003` is unchanged, all three `accepted`, and `ontrack plan --all` runs
- **THEN** the ADR lines come in the order `SDR-0001`, `SDR-0002`, `SDR-0003`
- **AND** the `SDR-0002` line starts with `  revised       accepted    SDR-0002` and ends with `(revision 1 → 2)`

#### Scenario: Output without the option is untouched
- **WHEN** `ontrack plan` runs without `--all` on a track with revised, new and unchanged ADRs
- **THEN** the output has no line for an unchanged ADR and no status column

#### Scenario: Check lines keep their place
- **WHEN** `ADR-0006-commits` is `check` and `accepted`, and `ontrack plan --all` runs
- **THEN** its line is `  check         accepted    ADR-0006-commits`, followed by the same `- ` and `+ ` lines as without `--all`


#### Scenario: Instructions lines keep their place
- **WHEN** `ADR-0002-localization` is `instructions` and `accepted`, and `ontrack plan --all` runs
- **THEN** its line is `  instructions  accepted    ADR-0002-localization`, followed by its title and then by the same `- ` and `+ ` lines as without `--all`
