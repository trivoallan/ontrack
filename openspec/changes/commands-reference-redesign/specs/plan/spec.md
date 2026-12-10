## MODIFIED Requirements

### Requirement: Output steps
The output SHALL follow the requirements of this specification, per track, tracks sorted by alias, in these steps, in this order:
1. the summary line;
2. the ADR lines;
3. the `- ` and `+ ` lines after an ADR's line, when it has some;
4. the rename line, when there is one;
5. the migration lines, when there are any;
6. the visibility line, when there is one (see "Visibility line").

The example the commands reference shows is `test/fixtures/plan/output.txt`, and the tests compare the output against it byte for byte.

#### Scenario: Rename before migration
- **WHEN** a rename of `docs/adr/trivoallan/` is pending for track `engineering`, and `docs/adr/ADR-0030-extra.md` matches an ADR the track ships
- **THEN** the rename line comes after the ADR lines and before the line `migration: 1 file docs/adr/ → docs/adr/engineering/`

#### Scenario: The published example
- **WHEN** track `platform` has ADR-0006 and ADR-0010 revised, ADR-0015 new and three unchanged, and five files to migrate
- **THEN** the output is `test/fixtures/plan/output.txt`, byte for byte
