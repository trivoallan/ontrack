## MODIFIED Requirements

### Requirement: Output steps
The output SHALL follow the contract in the commands reference, `docs/commands/plan-output.md`, with `plan-sync-lines.md`, `plan-all.md` and `plan-moves-and-warnings.md` beside it, per track, tracks sorted by alias, in these steps, in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after a `check` or `instructions` ADR's line;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the visibility line, when there is one (see "Visibility line").

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`
