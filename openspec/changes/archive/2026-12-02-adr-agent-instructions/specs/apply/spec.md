## MODIFIED Requirements

### Requirement: Rulings are never overwritten
`apply` MUST NOT write to, move or delete a `revised` or `unreadable` ADR, except moving it as part of a migration. It MUST NOT delete a `removed` ADR unless `--prune` is given, and MUST NOT write to an `undetermined` ADR unless `--confirm` names it. In an ADR the repository already holds, `apply` MUST NOT change any line other than `revision:` (see "Confirming undetermined ADRs"), the check line (see "Synchronizing checks") and the instructions lines (see "Synchronizing instructions"). It MUST NOT commit.

#### Scenario: Revised ADR left alone
- **WHEN** `docs/adr/platform/SDR-0006.md` is `revised`
- **THEN** after `apply` its bytes are unchanged and `apply` exits with `2`

#### Scenario: Revised ADR does not get the new check
- **WHEN** `docs/adr/platform/SDR-0006.md` has `revision: 1` and no check line, and the track ships `revision: 2` and `check: exit 0`
- **THEN** after `apply` its bytes are unchanged

#### Scenario: Revised ADR does not get the new instructions
- **WHEN** `docs/adr/platform/SDR-0006.md` has `revision: 1` and no instructions lines, and the track ships `revision: 2` with instructions lines
- **THEN** after `apply` its bytes are unchanged

## ADDED Requirements

### Requirement: Synchronizing instructions
For each `check` or `instructions` ADR whose instructions lines differ from the track's (see `plan`), `apply` SHALL make the local copy's instructions lines the same as the track's, with no option needed:
- when both have instructions lines, it SHALL replace the local ones with the track's;
- when only the track has one, it SHALL insert the track's lines right after the check line, or, without a check line, right after the column-zero `revision:` line of the frontmatter. The check line meant here is the one the copy holds once its check is synchronized;
- when the track has none, it SHALL delete the local ones.

The written lines SHALL be the track's lines as written, each ending like the other lines of the local file. Nothing else in the file SHALL change: status, traits, check line (beyond its own synchronization), date, authors and body stay as the repository wrote them. When the local copy is a flat-layout file, the lines SHALL be written after the file has moved. The ADR SHALL be printed as `synced`, followed by the same `- ` and `+ ` lines `plan` prints for it. After the run, the ADR is `unchanged`. When the frontmatter of the local copy cannot be recognized, `apply` MUST fail before its first write, with code `E209` and a message naming the ADR's file.

#### Scenario: Instructions added to a ruled ADR
- **WHEN** `docs/adr/engineering/ADR-0002-localization.md` is `accepted` with filled-in traits, `revision: 1`, no check line and no instructions, the track ships `revision: 1` with `instructions:` and `  - Write in French from the first draft.`, and `apply` runs
- **THEN** the file holds those two lines right after `revision: 1`, and every other line is unchanged
- **AND** a second `plan` reports the ADR as `unchanged`

#### Scenario: Instructions replaced
- **WHEN** the local copy holds `instructions:` and `  - A.`, and the track ships `instructions:`, `  - B.` and `  - C.`
- **THEN** after `apply` the local copy holds `instructions:`, `  - B.` and `  - C.` at the place of the former lines, and every other line is unchanged

#### Scenario: Instructions removed
- **WHEN** the local copy holds instructions lines and the track has none
- **THEN** after `apply` the local copy has no `instructions:` line and no item line of the former ones, and every other line is unchanged

#### Scenario: Check and instructions synchronized together
- **WHEN** a `check` ADR's local copy has `check: exit 0` and the instruction `A.`, and the track ships `check: exit 1` and the instruction `B.`
- **THEN** after `apply` the local copy holds `check: exit 1` and the instruction `B.`, and `apply` prints one `synced` line followed by the `- ` and `+ ` lines of both

#### Scenario: Windows line endings kept
- **WHEN** the local copy uses CRLF line endings and the track, with LF endings, ships instructions lines the local copy lacks
- **THEN** every inserted line ends with CRLF and no other line changes

#### Scenario: Dry run
- **WHEN** `apply --dry-run` runs on a project with one `instructions` ADR
- **THEN** the output starts with `dry run: nothing written`, names the ADR as `synced` with its `-` and `+` lines, every file is byte-identical afterwards, and the exit code is `0`
