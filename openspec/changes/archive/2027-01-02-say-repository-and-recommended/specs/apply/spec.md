## MODIFIED Requirements

### Requirement: Same plan as plan
`ontrack apply` SHALL act only on the plan `ontrack plan` would print for the same repository at the same moment. It MUST NOT make any network call, and every file it writes, moves or deletes SHALL be under the repository's `docs/adr/`, except the root `AGENTS.md`, which it writes as described in `agents-file`.

#### Scenario: Nothing to apply
- **WHEN** `plan` reports every ADR unchanged, no migration, and nothing about `AGENTS.md`
- **THEN** `apply` writes nothing, prints the same output as `plan`, and exits with `0`

### Requirement: Importing new ADRs
For each `new` ADR, `apply` SHALL copy the track file to `docs/adr/<alias>/<file>`, byte for byte, creating the directory when needed.

#### Scenario: New ADR imported
- **WHEN** track `platform` ships `SDR-0015.md` and the repository has no copy
- **THEN** `docs/adr/platform/SDR-0015.md` exists and is byte-identical to the track file

### Requirement: Flat-layout migration
For each file in a track's migration, `apply` SHALL move `docs/adr/<file>` to `docs/adr/<alias>/<file>`. Inside a git work tree it SHALL use `git mv`, falling back to a plain rename when git refuses (for example an untracked file); outside a git work tree it SHALL rename. The file's content SHALL NOT change.

#### Scenario: Flat files moved with git
- **WHEN** the repository uses git and `docs/adr/SDR-0006.md` belongs to track `platform`
- **THEN** after `apply`, `git status` reports a rename to `docs/adr/platform/SDR-0006.md`, with identical content

#### Scenario: Outside git
- **WHEN** the repository does not use git
- **THEN** the file is renamed, with identical content

### Requirement: Links broken by a move
After a migration or a rename, `apply` SHALL list every link a move breaks in the repository's `*.md` files (outside `node_modules/` and `.git/`): a link whose target, resolved from the file that holds it, is a moved file; and a link held by a moved file whose target is an existing file left in place.

#### Scenario: Links held by a moved ADR
- **WHEN** `docs/adr/SDR-0006.md` moves to `docs/adr/platform/` and holds `[ten](SDR-0010.md)` and `[local](0001-local.md)`, `SDR-0010.md` moves too and `0001-local.md` stays
- **THEN** the output lists `docs/adr/platform/SDR-0006.md:1  0001-local.md → ../0001-local.md` and does not list the link to `SDR-0010.md`

### Requirement: No commit
`apply` MUST NOT commit.

#### Scenario: Move left uncommitted
- **WHEN** the repository uses git and `apply` moves `docs/adr/SDR-0006.md` to `docs/adr/platform/`
- **THEN** `git status` reports the rename as a change to commit, and the last commit is the one made before `apply`

### Requirement: Dry run
With `--dry-run`, `apply` SHALL print exactly what it would do with the same options, and MUST NOT create, modify, move or delete any file.

#### Scenario: Dry run of confirm all
- **WHEN** `apply --confirm all --dry-run` runs on a repository with two undetermined ADRs
- **THEN** the output names both ADRs as to be confirmed, and every file is byte-identical afterwards

### Requirement: Dry run first line
With `--dry-run`, the first line SHALL be `dry run: nothing written`.

#### Scenario: Dry run of a synchronization
- **WHEN** `apply --dry-run` runs on the same repository
- **THEN** the output starts with `dry run: nothing written`, names the ADR as `synced` with its `-` and `+` lines, every file is byte-identical afterwards, and the exit code is `0`

### Requirement: Own ADRs moved to local
For each file of the own ADRs migration `plan` reports, `apply` SHALL move `docs/adr/<file>` to `docs/adr/local/<file>`, creating the directory when needed, in the way and with the output of a track's flat-layout migration: `git mv` inside a git work tree, content unchanged, one `moved` line per file, and the links the move breaks listed as for any migration.

#### Scenario: Own ADRs moved with git
- **WHEN** the repository uses git and `docs/adr/ADR-0001-cache.md` matches no track ADR
- **THEN** after `apply`, `git status` reports a rename to `docs/adr/local/ADR-0001-cache.md`, with identical content
- **AND** a following `plan` reports no migration

#### Scenario: Link to a moved own ADR
- **WHEN** `docs/index.md` line 4 holds `[cache](adr/ADR-0001-cache.md)` and that ADR moves
- **THEN** the output lists `docs/index.md:4  adr/ADR-0001-cache.md → adr/local/ADR-0001-cache.md`

#### Scenario: Link from an own ADR to an imported one
- **WHEN** `docs/adr/ADR-0001-cache.md` holds `[commits](trivoallan/ADR-0006-commits.md)` and moves
- **THEN** the output lists `docs/adr/local/ADR-0001-cache.md:<line>  trivoallan/ADR-0006-commits.md → ../trivoallan/ADR-0006-commits.md`

### Requirement: Own ADRs moved without a track
`apply` SHALL move the own ADRs when the repository has no track too.

#### Scenario: Own ADRs moved without any track
- **WHEN** the repository installs no track and holds `docs/adr/ADR-0001-cache.md`
- **THEN** `apply` prints `local: 1 moved` and a `moved` line for `ADR-0001-cache.md`, and the file is at `docs/adr/local/ADR-0001-cache.md` only

### Requirement: How the old folder moves
Inside a git work tree, `apply` SHALL move the old folder with `git mv`, falling back to a plain rename when git refuses; outside a git work tree it SHALL rename.

#### Scenario: Rename with git
- **WHEN** the repository uses git
- **THEN** `git status` reports each file of the folder as renamed to `docs/adr/engineering/`

### Requirement: Instructions synchronization output
An ADR whose instructions lines are synchronized SHALL be printed as `synced`, followed by the same `- ` and `+ ` lines `plan` prints for it.

#### Scenario: One synced line for check and instructions
- **WHEN** a `check` ADR's local copy has `check: exit 0` and the instruction `A.`, and the track ships `check: exit 1` and the instruction `B.`
- **THEN** `apply` prints one `synced` line followed by the `- ` and `+ ` lines of both

#### Scenario: Dry run
- **WHEN** `apply --dry-run` runs on a repository with one `instructions` ADR
- **THEN** the output starts with `dry run: nothing written`, names the ADR as `synced` with its `-` and `+` lines, every file is byte-identical afterwards, and the exit code is `0`

### Requirement: Visibility warning
For each track whose visibility is `private`, in a repository whose visibility is `public` or undeclared, `apply` SHALL write to stderr, before any other next step, `warning: <alias>:` followed by the text of `plan`'s visibility line after `visibility: `. It SHALL write it in a dry run too. Standard output, the files written and the exit code SHALL NOT depend on it.

#### Scenario: Private track, public repository
- **WHEN** track `platform` declares `"visibility": "private"`, the repository's `package.json` declares `"visibility": "public"`, and `apply` imports 2 new ADRs of `platform`
- **THEN** stderr starts with `warning: platform: private track, public repository`
- **AND** both ADRs are written, and the exit code is what it is without the warning

#### Scenario: Private track, undeclared repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares no visibility
- **THEN** stderr starts with `warning: platform: private track; declare this repository's visibility in its package.json`

#### Scenario: Private track, private repository
- **WHEN** track `platform` declares `"visibility": "private"` and the repository's `package.json` declares `"visibility": "private"`
- **THEN** stderr holds no `warning:` line

### Requirement: Run in a track's own directory
When the repository has no track and its `package.json` declares a track, `apply` SHALL write on standard error the lines `plan` writes there.

#### Scenario: Right after init --track
- **WHEN** `ontrack apply` runs in the directory `init --track` created
- **THEN** standard error names the track and holds the `file:` install of a repository next to it
