## ADDED Requirements

### Requirement: Decisions to re-read reported
After the last track, `plan` SHALL report each decision in force that supersedes a revised ADR (see `review`, "Decisions to re-read"): `reread: <n> decision(s) superseding a revised ADR, to re-read against the revision`, then one line per decision: two spaces, `reread` in the 12-character column, two spaces, the reference of the decision, ` supersedes `, and the reference of the revised ADR. The ADR keeps its `revised` line. When the ADRs cannot be read, `plan` SHALL print no such line.

#### Scenario: A superseded ADR is revised
- **WHEN** `trivoallan/ADR-0012-delivery` is revised, and `local/ADR-0001-deliver-by-hand` supersedes it
- **THEN** the output holds `reread: 1 decision superseding a revised ADR, to re-read against the revision`, then `  reread        local/ADR-0001-deliver-by-hand supersedes trivoallan/ADR-0012-delivery`, and the exit code is `2`

#### Scenario: No decision supersedes it
- **WHEN** no `accepted` ADR supersedes a revised ADR
- **THEN** `plan` prints no `reread` line
