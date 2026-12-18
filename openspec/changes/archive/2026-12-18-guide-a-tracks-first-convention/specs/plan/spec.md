## ADDED Requirements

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
