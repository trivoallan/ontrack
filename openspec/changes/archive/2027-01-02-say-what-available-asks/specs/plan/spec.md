## ADDED Requirements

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

## MODIFIED Requirements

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
