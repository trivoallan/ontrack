Issue served: trivoallan/ontrack#479 (say what on-demand import leaves unsaid)

## ADDED Requirements

### Requirement: Instructions block out of date beside a held ADR
When the repository already holds the ADR and the instructions block of `AGENTS.md` is missing or out of date, `add` SHALL say so on standard error and name `apply`, which updates it. It SHALL still change no file and exit with `0`. When `apply` would also import ADRs an entry under `ontrack.import` would leave out, the lines of "What apply would import" SHALL precede it.

#### Scenario: Ruled since the last apply
- **WHEN** `platform/ADR-0006-commits` has been accepted since `AGENTS.md` was written, and `ontrack add platform ADR-0006` runs
- **THEN** standard error holds ``next: the instructions block of AGENTS.md is out of date, `npx -p @trivoallan/ontrack ontrack apply` updates it``, no file changes, and the exit code is `0`

#### Scenario: Block up to date
- **WHEN** the block is up to date and `add` names a held ADR
- **THEN** standard error is empty
