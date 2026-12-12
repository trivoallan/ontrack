## ADDED Requirements

### Requirement: Carried-over ADRs
A carried-over ADR is one the `plan` capability reports as `carried`. Without an argument, `ontrack review` MUST NOT select it to rule again. Named as the argument, it SHALL be treated as a revised ADR: the prompt to rule it again is printed.

#### Scenario: Not ruled again by default
- **WHEN** no ADR is new or `proposed`, `ADR-0001-record-architecture-decisions` is revised and `ADR-0007-tests` is carried over
- **THEN** the prompt to rule again lists `ADR-0001-record-architecture-decisions` only

#### Scenario: Named to rule it again
- **WHEN** the user runs `ontrack review ADR-0007-tests`, and that ADR is carried over
- **THEN** the prompt to rule it again is printed, and the exit code is `2`

### Requirement: Carried-over ADRs in the prompt to rule again
When the prompt to rule the revised ADRs again is printed and ADRs are carried over, it SHALL say, before the tracking paragraph, that their revision changes no trait key, that `npx ontrack apply` carries their ruling over, and that they are ruled again only when the user asks, with `npx ontrack review <adr>`; then list each as `- `, its path and title, and `, revision <local> → <upstream>`.

#### Scenario: Listed after the steps
- **WHEN** `ADR-0001-record-architecture-decisions` is revised and `ADR-0007-tests` (title `Tests`) is carried over from revision 1 to 2
- **THEN** the prompt holds `- \`docs/adr/trivoallan/ADR-0007-tests.md\` (Tests), revision 1 → 2` after the steps

### Requirement: Carried-over ADRs when nothing is to review
When there is nothing to review, the line on standard error SHALL be followed by `carried over: <n> revised ADR(s) whose revision changes no trait key; \`npx ontrack apply\` keeps the ruling, \`npx ontrack review <adr>\` rules one again`, then one line per carried-over ADR: two spaces, its reference and ` (revision <local> → <upstream>)`.

#### Scenario: Nothing else to review
- **WHEN** every ADR is ruled and `trivoallan/ADR-0007-tests` is carried over from revision 1 to 2
- **THEN** standard output is empty, standard error ends with `  trivoallan/ADR-0007-tests (revision 1 → 2)`, and the exit code is `0`
