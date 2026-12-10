## MODIFIED Requirements

### Requirement: Output steps
The output SHALL follow the contract in the commands reference, `docs/commands/plan-output.md`, with `plan-sync-lines.md`, `plan-all.md` and `plan-moves-and-warnings.md` beside it, per track, tracks sorted by alias, in these steps, in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after an ADR's line, when it has some;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the visibility line, when there is one (see "Visibility line").

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

### Requirement: Instructions lines after an ADR line
Step 3 SHALL then hold, after a `check`, `instructions` or `revised` ADR's line and when the instructions lines differ: four spaces, `- ` and the instruction for each instruction of the local copy, in order; then four spaces, `+ ` and the instruction for each instruction of the track, in order. Instructions are read as in `instructions`, "Instruction items", whatever the ADR's status. A `revised` ADR's line is followed by its instructions lines only, never by check lines.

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
