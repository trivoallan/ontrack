# apply Specification

## Purpose

`ontrack apply` brings a downstream repository in line with what `ontrack plan` reports, in one command, without ever overwriting a ruling the repository already holds.

## Requirements

### Requirement: Same plan as plan
`ontrack apply` SHALL act only on the plan `ontrack plan` would print for the same repository at the same moment. It MUST NOT make any network call, and every file it writes, moves or deletes SHALL be under the repository's `docs/adr/`, except the root `AGENTS.md`, which it writes as described in `agents-file`.

#### Scenario: Nothing to apply
- **WHEN** `plan` reports every ADR unchanged, no migration, and nothing about `AGENTS.md`
- **THEN** `apply` writes nothing, prints the same output as `plan`, and exits with `0`

### Requirement: Importing new ADRs
For each `new` ADR, `apply` SHALL copy the track file to `docs/adr/<alias>/<file>`, byte for byte, creating the directory when needed. It SHALL NOT import an `available` ADR.

#### Scenario: New ADR imported
- **WHEN** track `platform` ships `SDR-0015.md` and the repository has no copy
- **THEN** `docs/adr/platform/SDR-0015.md` exists and is byte-identical to the track file

#### Scenario: Available ADR left out
- **WHEN** track `platform` is on-demand and ships `SDR-0001.md` as `accepted` and `SDR-0015.md` as `proposed`, and the repository has no copy of either
- **THEN** `apply` imports `SDR-0001.md` only, and exits with `0`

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

### Requirement: Files of a renamed folder
A file of a renamed folder SHALL count as moved, from its old path to its path under `docs/adr/<alias>/`.

#### Scenario: Link into a renamed folder
- **WHEN** `docs/adr/local/ADR-0001-propose-changes-from-labelled-issues.md` line 20 holds `[ADR-0014](../trivoallan/ADR-0014-work-tracking.md)` and `trivoallan` is renamed to `engineering`
- **THEN** the output lists `docs/adr/local/ADR-0001-propose-changes-from-labelled-issues.md:20  ../trivoallan/ADR-0014-work-tracking.md → ../engineering/ADR-0014-work-tracking.md`

### Requirement: Links that stay valid
A link that stays valid after the move (both ends moved together) SHALL NOT be listed, and a link held by a moved file SHALL be reported at the file's new path.

#### Scenario: Links inside the renamed folder
- **WHEN** `docs/adr/trivoallan/ADR-0002-localization.md` links to `ADR-0001-record-architecture-decisions.md` in the same folder
- **THEN** no link is listed for it

### Requirement: Links recognized
Inline links, images and reference-style definitions SHALL be recognized; anchors and link titles SHALL be ignored when resolving; links inside fenced code blocks and links with a URL scheme SHALL be skipped.

#### Scenario: Link in a code block ignored
- **WHEN** the only link to a moved file sits inside a fenced code block
- **THEN** no link is listed

### Requirement: Link entries
Each entry SHALL read `<file>:<line>  <old target> → <new target>`, the new target being relative to the same file. `apply` MUST NOT rewrite any link.

#### Scenario: Inline link listed
- **WHEN** `docs/arc42.md` line 12 holds `[commits](adr/SDR-0006.md#context)` and `SDR-0006.md` moves to `docs/adr/platform/`
- **THEN** the output lists `docs/arc42.md:12  adr/SDR-0006.md → adr/platform/SDR-0006.md`
- **AND** `docs/arc42.md` is unchanged

### Requirement: Ruled ADRs left alone
`apply` MUST NOT write to, move or delete a `revised` or `unreadable` ADR, except moving it as part of a migration. It MUST NOT delete a `removed` ADR unless `--prune` is given, and MUST NOT write to an `undetermined` ADR unless `--confirm` names it.

#### Scenario: Revised ADR left alone
- **WHEN** `docs/adr/platform/SDR-0006.md` is `revised`
- **THEN** after `apply` its bytes are unchanged and `apply` exits with `2`

#### Scenario: Revised ADR does not get the new check
- **WHEN** `docs/adr/platform/SDR-0006.md` has `revision: 1` and no check line, and the track ships `revision: 2` and `check: exit 0`
- **THEN** after `apply` its bytes are unchanged

#### Scenario: Revised ADR does not get the new instructions
- **WHEN** `docs/adr/platform/SDR-0006.md` has `revision: 1` and no instructions lines, and the track ships `revision: 2` with instructions lines
- **THEN** after `apply` its bytes are unchanged

### Requirement: Lines apply may change
In an ADR the repository already holds, `apply` MUST NOT change any line other than `revision:` (see "Confirming an undetermined ADR" and "Carrying over a ruling"), the check line (see "Check line synchronized") and the instructions lines (see "Instructions lines synchronized").

#### Scenario: Only the synchronized lines change
- **WHEN** an ADR the repository holds has a status, traits, a date and authors, and `apply` synchronizes its check line and its instructions lines
- **THEN** after `apply` only its check line and its instructions lines differ

### Requirement: No commit
`apply` MUST NOT commit.

#### Scenario: Move left uncommitted
- **WHEN** the repository uses git and `apply` moves `docs/adr/SDR-0006.md` to `docs/adr/platform/`
- **THEN** `git status` reports the rename as a change to commit, and the last commit is the one made before `apply`

### Requirement: Pruning removed ADRs
With `--prune`, `apply` SHALL delete each `removed` ADR from `docs/adr/<alias>/`. Without it, `removed` ADRs SHALL stay in place.

#### Scenario: Prune
- **WHEN** `docs/adr/platform/SDR-0012.md` is `removed` and `apply --prune` runs
- **THEN** the file no longer exists

### Requirement: Confirming an undetermined ADR
`--confirm <name>` (repeatable) SHALL set, in the named `undetermined` ADR's frontmatter, a column-zero `revision:` line to the upstream revision, when that revision is above `0`. It SHALL replace an existing line or insert it right after the `status:` line (or as the first frontmatter line when there is no `status:`). Nothing else in the file SHALL change.

#### Scenario: Confirm one ADR
- **WHEN** `docs/adr/platform/SDR-0003.md` holds `revision: 0`, the track ships `revision: 2`, and `apply --confirm SDR-0003` runs
- **THEN** the file holds `revision: 2` and every other line is unchanged

### Requirement: Confirming all undetermined ADRs
`--confirm all` SHALL do the same for every `undetermined` ADR whose upstream copy has a revision above `0`, and MUST NOT write to the others.

#### Scenario: Confirm all
- **WHEN** `docs/adr/platform/A.md` and `docs/adr/platform/B.md` both hold `revision: 0`, the track ships `A.md` with `revision: 2` and `B.md` with no revision, and `apply --confirm all` runs
- **THEN** `A.md` holds `revision: 2` and `B.md` is unchanged

#### Scenario: Confirm all with an upstream revision of 0
- **WHEN** `docs/adr/platform/A.md` and `docs/adr/platform/B.md` hold no `revision:`, the track ships `A.md` with `revision: 2` and `B.md` with `revision: 0`, and `apply --confirm all` runs
- **THEN** `apply` prints `platform: 1 confirmed`, `A.md` holds `revision: 2`, and `B.md` is byte-identical

### Requirement: Name that cannot be confirmed
A name that is not an `undetermined` ADR with an upstream revision above `0` SHALL make `apply` fail with `E205` and code `1` before writing anything.

#### Scenario: Confirm a name that is not undetermined
- **WHEN** `apply --confirm SDR-0006` runs and `SDR-0006` is `revised`
- **THEN** `apply` exits with `1`, names `SDR-0006`, and no file was written

#### Scenario: Confirm a name whose upstream revision is 0
- **WHEN** the track ships `B.md` with `revision: 0`, the repository's copy has no `revision:`, and `apply --confirm B` runs
- **THEN** `apply` exits with `1`, prints `E205`, and no file was written

### Requirement: Dry run
With `--dry-run`, `apply` SHALL print exactly what it would do with the same options, and MUST NOT create, modify, move or delete any file.

#### Scenario: Dry run of confirm all
- **WHEN** `apply --confirm all --dry-run` runs on a repository with two undetermined ADRs
- **THEN** the output names both ADRs as to be confirmed, and every file is byte-identical afterwards

### Requirement: Output order
`apply` SHALL print, per track, one line per action (`imported`, `moved`, `confirmed`, `carried`, `synced`, `pruned`, laid out like `plan` lines), then the links to update, then the `AGENTS.md` lines (see `agents-file`), then the `plan` output of what still needs a human, if anything.

#### Scenario: Partly pending
- **WHEN** a track has one `new` and one `revised` ADR
- **THEN** `apply` imports the new one, prints it as `imported`, prints the `revised` line under what remains, and exits with `2`

### Requirement: Synced action lines
A `synced` or `carried` line SHALL be followed by the same `- ` and `+ ` lines `plan` prints for that ADR.

#### Scenario: Only a check to synchronize
- **WHEN** track `trivoallan` has one `check` ADR, `ADR-0006-commits`, with a local line `check: exit 0` and a track line `check: exit 1`, and everything else is current
- **THEN** `apply` prints `trivoallan: 1 synced`, then `  synced        ADR-0006-commits`, then `    - check: exit 0`, then `    + check: exit 1`, and exits with `0`

### Requirement: Dry run first line
With `--dry-run`, the first line SHALL be `dry run: nothing written`.

#### Scenario: Dry run of a synchronization
- **WHEN** `apply --dry-run` runs on the same repository
- **THEN** the output starts with `dry run: nothing written`, names the ADR as `synced` with its `-` and `+` lines, every file is byte-identical afterwards, and the exit code is `0`

### Requirement: Exit code
`apply` SHALL exit with `2` when the plan after the run (or, in a dry run, the plan the run would leave) still has pending changes or the `AGENTS.md` block is `skipped` (or, in a dry run, still to create or update), with `0` otherwise, and with `1` on error.

#### Scenario: Only the instructions block to write
- **WHEN** every ADR is unchanged and the `AGENTS.md` block is out of date
- **THEN** `apply` prints `AGENTS.md: instructions block updated` and exits with `0`

### Requirement: Checks before the first write
Every check on ADR actions SHALL run before the first write, so that an error never leaves a partly applied repository.

#### Scenario: Error before the import
- **WHEN** the track ships a `new` ADR and `apply --confirm SDR-0006` runs while `SDR-0006` is `revised`
- **THEN** `apply` exits with `1` and the `new` ADR is not imported

### Requirement: Next step for proposed ADRs
When at least one ADR under `docs/adr/` is `proposed` after the run, `apply` SHALL write the next step to stderr: the count, that the ADRs are ruled when the user chooses and the repository works as it is, then that `check` runs only the decided ADRs and to start with a few, then `ontrack review` as a shell command and as a prompt for a coding agent; standard output and the exit code SHALL NOT depend on it.

#### Scenario: Next step after an import
- **WHEN** `apply` imports three `proposed` ADRs
- **THEN** stderr reads `next: 3 proposed ADRs, ruled when you choose: the repository works as it is`, then `  check runs only the decided ADRs. Start with a few:`, then `  from a shell:  claude "$(npx ontrack review)"`, then ``  as a prompt:   Run `npx ontrack review` and follow its output.``, and standard output and the exit code are what they are without it

#### Scenario: Next step for a single proposed ADR
- **WHEN** `apply` imports one `proposed` ADR
- **THEN** stderr starts with `next: 1 proposed ADR, ruled when you choose: the repository works as it is`

### Requirement: Next step for revised ADRs
When no ADR is `proposed` and at least one is revised (see the `review` capability), `apply` SHALL write to stderr the count of the revised ADRs to rule again, then the same two `ontrack review` lines. When every revised ADR is superseded, the first line SHALL instead be `next: <n> revised ADR(s) superseded by a decision, to re-read against the revision`.

#### Scenario: Next step for revised ADRs
- **WHEN** no ADR is `proposed` after the run and one `accepted` ADR is `revised`
- **THEN** stderr starts with `next: 1 revised ADR to rule again`, followed by the two `ontrack review` lines, and contains no `check runs` line

#### Scenario: No next step
- **WHEN** no ADR under `docs/adr/` is `proposed` or revised after the run
- **THEN** `apply` writes nothing to stderr

#### Scenario: Next step for a superseded ADR
- **WHEN** no ADR is `proposed` after the run, and the only revised ADR is superseded
- **THEN** stderr starts with `next: 1 revised ADR superseded by a decision, to re-read against the revision`, followed by the two `ontrack review` lines

### Requirement: Check line synchronized
For each `check` ADR (see `plan`), `apply` SHALL make the check line of the local copy the same as the track's, with no option needed. Nothing else in the file SHALL change: status, traits, date, authors and body stay as the repository wrote them. After the run, the ADR is `unchanged`.

#### Scenario: Check added to a ruled ADR
- **WHEN** `docs/adr/trivoallan/ADR-0006-commits.md` is `accepted` with filled-in traits, `revision: 1` and no check line, the track ships `revision: 1` and `check: npx commitlint --last`, and `apply` runs
- **THEN** the file holds `check: npx commitlint --last` on the line after `revision: 1`, and every other line is unchanged
- **AND** a second `plan` reports the ADR as `unchanged`

### Requirement: Check line replaced or inserted
When the track has a check line, `apply` SHALL replace the local check line with it, or, when the local copy has none, insert it right after the column-zero `revision:` line of the frontmatter.

#### Scenario: Check replaced
- **WHEN** the local copy holds `check: exit 0` and the track ships `check: exit 1  # stricter`
- **THEN** after `apply` the local line is `check: exit 1  # stricter`, at the same place, and every other line is unchanged

### Requirement: Check line deleted
When the track has no check line, `apply` SHALL delete the local check line.

#### Scenario: Check removed
- **WHEN** the local copy holds `check: exit 0` and the track has no check line
- **THEN** after `apply` the local copy has no check line and every other line is unchanged

### Requirement: Check line ending
The written check line SHALL end like the other lines of the local file.

#### Scenario: Windows line endings kept
- **WHEN** the local copy uses CRLF line endings and the track, with LF endings, ships a check line the local copy lacks
- **THEN** the inserted line ends with CRLF and no other line changes

### Requirement: Check line of a flat-layout copy
When the local copy is a flat-layout file, the check line SHALL be written after the file has moved.

#### Scenario: Flat-layout copy
- **WHEN** `docs/adr/SDR-0006.md` belongs to track `platform`, is up to date, and lacks the check line the track ships
- **THEN** after `apply`, `docs/adr/platform/SDR-0006.md` holds the check line and `docs/adr/SDR-0006.md` no longer exists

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

### Requirement: Own ADR destination taken
When `docs/adr/local/<file>` already exists, `apply` SHALL fail before writing anything, naming both paths.

#### Scenario: Destination taken
- **WHEN** `docs/adr/ADR-0001-cache.md` and `docs/adr/local/ADR-0001-cache.md` both exist
- **THEN** `apply` fails, names both paths, and no file has changed

### Requirement: Own ADRs migration in a dry run
`--dry-run` SHALL list the moves of the own ADRs without making them.

#### Scenario: Dry run of the own ADRs migration
- **WHEN** `apply --dry-run` runs and `docs/adr/ADR-0001-cache.md` matches no track ADR
- **THEN** the output holds a `moved` line for `ADR-0001-cache.md`, and the file is still at `docs/adr/ADR-0001-cache.md`

### Requirement: Old folder moved as a whole
For a track whose plan reports a rename (see `plan`), `apply` SHALL move the old folder to `docs/adr/<alias>/` as a whole, before any other action on that track, so that every later action runs on the moved copies. No file's content SHALL change, and files the track no longer ships SHALL move with the others.

#### Scenario: Rulings kept
- **WHEN** the package once installed as `trivoallan` is now installed as `engineering`, and `docs/adr/trivoallan/ADR-0009-branching.md` is `accepted` with `model: github-flow`
- **THEN** after `apply`, `docs/adr/engineering/ADR-0009-branching.md` is byte-identical to the old file, `docs/adr/trivoallan/` no longer exists, and `plan` prints `engineering: 26 unchanged`

### Requirement: How the old folder moves
Inside a git work tree, `apply` SHALL move the old folder with `git mv`, falling back to a plain rename when git refuses; outside a git work tree it SHALL rename.

#### Scenario: Rename with git
- **WHEN** the repository uses git
- **THEN** `git status` reports each file of the folder as renamed to `docs/adr/engineering/`

### Requirement: Rename output
`apply` SHALL print the rename as `renamed` in the track's counts and as a line `  renamed       docs/adr/<old>/ → docs/adr/<alias>/`, before the other action lines.

#### Scenario: Rename then import
- **WHEN** a rename is pending and the track ships one ADR the old folder lacks
- **THEN** the output reads `engineering: 1 renamed, 1 imported`, then the `renamed` line, then the `imported` line, and the new ADR is written in `docs/adr/engineering/`

### Requirement: Rename in a dry run
With `--dry-run`, the old folder SHALL NOT move.

#### Scenario: Dry run of a rename
- **WHEN** `apply --dry-run` runs with a rename pending
- **THEN** the output starts with `dry run: nothing written`, holds the `renamed` line, and `docs/adr/trivoallan/` is unchanged

### Requirement: Superseding entries naming the old namespace
After a rename, `apply` SHALL list every `supersedes:` entry of an ADR under `docs/adr/` that reads `<old>/<adr>`, under a line `supersedes to update:`, one per entry: `  <file>:<line>  <old>/<adr> → <alias>/<adr>`, the file being reported at its path after the run. `apply` MUST NOT rewrite any entry.

#### Scenario: Local ADR superseding a renamed one
- **WHEN** `docs/adr/local/ADR-0024-the-engineering-track-skips-the-cooldown.md` line 8 reads `supersedes: [local/ADR-0023, trivoallan/ADR-0018, trivoallan/ADR-0020]` and `trivoallan` is renamed to `engineering`
- **THEN** the output lists `  docs/adr/local/ADR-0024-the-engineering-track-skips-the-cooldown.md:8  trivoallan/ADR-0018 → engineering/ADR-0018` and the same for `ADR-0020`, and nothing for `local/ADR-0023`
- **AND** the file is unchanged

#### Scenario: Bare name not listed
- **WHEN** an ADR inside the renamed folder supersedes `ADR-0003`, a bare name
- **THEN** no entry is listed for it

### Requirement: Instructions lines synchronized
For each `check` or `instructions` ADR whose instructions lines differ from the track's (see `plan`), `apply` SHALL make the local copy's instructions lines the same as the track's, with no option needed. After the run, the ADR is `unchanged`.

#### Scenario: Instructions added to a ruled ADR
- **WHEN** `docs/adr/engineering/ADR-0002-localization.md` is `accepted` with filled-in traits, `revision: 1`, no check line and no instructions, the track ships `revision: 1` with `instructions:` and `  - Write in French from the first draft.`, and `apply` runs
- **THEN** the file holds those two lines right after `revision: 1`, and every other line is unchanged
- **AND** a second `plan` reports the ADR as `unchanged`

### Requirement: Instructions lines replaced
When both the local copy and the track have instructions lines, `apply` SHALL replace the local ones with the track's.

#### Scenario: Instructions replaced
- **WHEN** the local copy holds `instructions:` and `  - A.`, and the track ships `instructions:`, `  - B.` and `  - C.`
- **THEN** after `apply` the local copy holds `instructions:`, `  - B.` and `  - C.` at the place of the former lines, and every other line is unchanged

### Requirement: Instructions lines inserted
When only the track has instructions lines, `apply` SHALL insert the track's lines right after the check line, or, without a check line, right after the column-zero `revision:` line of the frontmatter. The check line meant here is the one the copy holds once its check is synchronized.

#### Scenario: Instructions inserted after the check line
- **WHEN** the local copy holds `check: exit 0` and no instructions lines, and the track ships `check: exit 0`, `instructions:` and `  - A.`
- **THEN** after `apply` the local copy holds `instructions:` and `  - A.` right after `check: exit 0`, and every other line is unchanged

### Requirement: Instructions lines deleted
When the track has no instructions lines, `apply` SHALL delete the local ones.

#### Scenario: Instructions removed
- **WHEN** the local copy holds instructions lines and the track has none
- **THEN** after `apply` the local copy has no `instructions:` line and no item line of the former ones, and every other line is unchanged

### Requirement: Instructions lines as written
The written lines SHALL be the track's lines as written, each ending like the other lines of the local file.

#### Scenario: Windows line endings kept
- **WHEN** the local copy uses CRLF line endings and the track, with LF endings, ships instructions lines the local copy lacks
- **THEN** every inserted line ends with CRLF and no other line changes

### Requirement: Rest of the file kept on instructions synchronization
When `apply` synchronizes instructions lines, nothing else in the file SHALL change: status, traits, check line (beyond its own synchronization), date, authors and body stay as the repository wrote them.

#### Scenario: Check and instructions synchronized together
- **WHEN** a `check` ADR's local copy has `check: exit 0` and the instruction `A.`, and the track ships `check: exit 1` and the instruction `B.`
- **THEN** after `apply` the local copy holds `check: exit 1` and the instruction `B.`

### Requirement: Instructions lines of a flat-layout copy
When the local copy is a flat-layout file, the instructions lines SHALL be written after the file has moved.

#### Scenario: Flat-layout copy with instructions
- **WHEN** `docs/adr/ADR-0006-commits.md` belongs to track `trivoallan`, is up to date, and lacks the instructions lines the track ships
- **THEN** after `apply`, `docs/adr/trivoallan/ADR-0006-commits.md` holds those lines and `docs/adr/ADR-0006-commits.md` no longer exists

### Requirement: Instructions synchronization output
An ADR whose instructions lines are synchronized SHALL be printed as `synced`, followed by the same `- ` and `+ ` lines `plan` prints for it.

#### Scenario: One synced line for check and instructions
- **WHEN** a `check` ADR's local copy has `check: exit 0` and the instruction `A.`, and the track ships `check: exit 1` and the instruction `B.`
- **THEN** `apply` prints one `synced` line followed by the `- ` and `+ ` lines of both

#### Scenario: Dry run
- **WHEN** `apply --dry-run` runs on a repository with one `instructions` ADR
- **THEN** the output starts with `dry run: nothing written`, names the ADR as `synced` with its `-` and `+` lines, every file is byte-identical afterwards, and the exit code is `0`

### Requirement: Instructions on an unrecognized frontmatter
When the frontmatter of the local copy cannot be recognized, `apply` MUST NOT write that file, and SHALL fail with code `E209` and the message `cannot set instructions: no recognizable frontmatter`. In practice it does not reach that point: `plan` classifies such an ADR as `unreadable`, and `apply` does not synchronize an `unreadable` ADR.

#### Scenario: Unrecognized frontmatter left alone
- **WHEN** the local copy of an ADR has no frontmatter `apply` can recognize, and the track ships instructions lines
- **THEN** after `apply` its bytes are unchanged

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

### Requirement: Carrying over a ruling
For each `carried` ADR, `apply` SHALL write the track's `revision:` into the local copy, as `--confirm` does, then synchronize its check line and its instructions lines as for a `check` or `instructions` ADR. Its status, traits, date, authors and body MUST NOT change. It SHALL print the action as `carried`, laid out like a `plan` line, with ` (revision <local> → <upstream>)`.

#### Scenario: Only the revision moves
- **WHEN** `ADR-0006-commits` is `carried` from revision 1 to 2, with the track's check line and instructions lines
- **THEN** `apply` prints `trivoallan: 1 carried`, then `  carried       ADR-0006-commits (revision 1 → 2)`, the copy differs only by `revision: 2`, `plan` then reports it `unchanged`, and the exit code is `0`

#### Scenario: Check and instructions come with it
- **WHEN** `ADR-0006-commits` is `carried`, with a local line `check: exit 0`, and the track ships `check: exit 1` and the instruction `A.`
- **THEN** after `apply` the copy holds `revision: 2`, `check: exit 1` and the instruction `A.`, and its `carried` line is followed by `    - check: exit 0`, `    + check: exit 1`, then `    + A.`

#### Scenario: Dry run
- **WHEN** `apply --dry-run` runs on a `carried` ADR
- **THEN** it prints the `carried` line and writes nothing

### Requirement: Exit code explained
When `apply` exits with `2` in its text form, the last line on standard error SHALL say that what is listed still needs a person and that this is not a failure. The `--json` output SHALL NOT carry it.

#### Scenario: A revised ADR left to rule
- **WHEN** `ontrack apply` leaves a `revised` ADR
- **THEN** it exits with `2`
- **AND** standard error ends with `exit code 2: what is listed above still needs a person, this is not a failure`

### Requirement: Run in a track's own directory
When the repository has no track and its `package.json` declares a track, `apply` SHALL write on standard error the lines `plan` writes there.

#### Scenario: Right after init --track
- **WHEN** `ontrack apply` runs in the directory `init --track` created
- **THEN** standard error names the track and holds the `file:` install of a repository next to it

### Requirement: Confirm command in the next step
When the plan left after the run has an `undetermined` ADR whose track copy has a revision above `0`, `apply` SHALL write on standard error the confirm lines `plan` writes.

#### Scenario: An undetermined ADR left
- **WHEN** `ontrack apply` leaves `A` undetermined, and the track's copy has `revision: 2`
- **THEN** standard error holds `  npx -p @trivoallan/ontrack ontrack apply --confirm A`

### Requirement: ADRs of a subscribed domain
`apply` SHALL import the `new` ADRs of a subscribed domain as any other. Removing a domain from the subscription SHALL remove no ADR from the repository, with or without `--prune`.

#### Scenario: Subscribed, then unsubscribed
- **WHEN** the repository subscribes to domain `quality`, `apply` imports `A.md`, the domain is removed from the list, and `apply --prune` runs
- **THEN** `docs/adr/platform/A.md` is byte-identical to what it was

### Requirement: Subscribed domain left to correct
`apply` SHALL import the other ADRs when the repository subscribes to a domain no ADR declares. It SHALL then print the line `plan` gives it under `remaining:`, and exit with `2`.

#### Scenario: One domain known, one misspelled
- **WHEN** the repository subscribes to `quality` and `securty`, and the track ships `A.md` with `domain: quality`
- **THEN** `apply` imports `A.md`, names `securty` under `remaining:`, and exits with `2`

### Requirement: Required ADRs imported
`apply` SHALL import an ADR that only a requirement selects as any other `new` one, and its `imported` line SHALL end with ` (required by <name>)`, as in `plan`. It SHALL NOT import a required ADR the repository holds, a `rejected` one included.

#### Scenario: A chain that ends on a rejected ADR
- **WHEN** the repository subscribes to the domain of `A.md`, which requires `B`, which requires `C`, and it holds `C.md` as `rejected`
- **THEN** `apply` prints `  imported      A`, then `  imported      B (required by A)`, and `docs/adr/platform/C.md` is byte-identical to what it was

### Requirement: Revision lines of a carried action
A `carried` line SHALL be followed, after its `- ` and `+ ` lines, by the revision lines `plan` prints for that ADR, in a dry run too.

#### Scenario: Described revision
- **WHEN** `ADR-0006-commits` is carried over from revision 1 to 2, and the track's copy holds `- Revision 2: a new recommendation.`
- **THEN** its `carried` line is followed by `    revision 2: a new recommendation.`

### Requirement: Command that rules a carried ADR again
When it carries rulings over, `apply` SHALL write to standard error `optional: <n> ruling(s) carried over, to rule again only if what changed calls for it`, then one line per ADR: two spaces and `npx ontrack review <reference>`. When decisions in force supersede the ADR, the lines SHALL name those decisions instead. Each reference SHALL be the one that holds once `apply` returns, so that the command runs as printed. The exit code MUST NOT change.

#### Scenario: One ruling carried over
- **WHEN** `trivoallan/ADR-0006-commits` is carried over and nothing else is to do
- **THEN** standard error names `npx ontrack review trivoallan/ADR-0006-commits`, and the exit code is `0`

#### Scenario: Superseded ADR
- **WHEN** `trivoallan/ADR-0006-commits` is carried over and `local/ADR-0001-commits`, in force, supersedes it
- **THEN** standard error names `npx ontrack review local/ADR-0001-commits`, and not the superseded ADR

#### Scenario: Rename in the same run
- **WHEN** `apply` carries over `ADR-0006-commits` while it renames `docs/adr/old/` to `docs/adr/trivoallan/`
- **THEN** standard error names `npx ontrack review trivoallan/ADR-0006-commits`, and under `--dry-run` `npx ontrack review old/ADR-0006-commits`

#### Scenario: Next run
- **WHEN** `apply` runs again with nothing to carry over
- **THEN** standard error does not hold the `optional:` line

### Requirement: Help on the ADRs imported
The help of `apply` SHALL say that, of a track imported on demand, it imports only the selected ADRs.

#### Scenario: Help of apply
- **WHEN** `ontrack apply --help` runs
- **THEN** standard output says that of a track imported on demand, only the selected ADRs are imported

### Requirement: Available ADRs left out of what remains
After a run that applied something, the `plan` output of what still needs a human SHALL NOT hold the line of "Meaning of available" (see `plan`).

#### Scenario: Something applied, something pending
- **WHEN** an on-demand track has one `new`, one `revised` and one `available` ADR, and `apply` runs
- **THEN** what remains holds the `revised` line, and no line says what `available` means
