## MODIFIED Requirements

### Requirement: ADRs already here
The prompt SHALL list every ADR the repository holds, as the `instructions` capability reads them, in reference order: its path, its title and its status. It SHALL then list the ADRs the `plan` capability reports as `new`, at the path `apply` would write them, with their titles. A list with no entry SHALL be replaced by one line saying there is none. The line saying that a decision one of them covers must not be recorded again SHALL follow the lists, unless both have no entry.

#### Scenario: Held and new ADRs
- **WHEN** the repository holds `docs/adr/local/ADR-0001-a.md`, `accepted`, and the track installed as `platform` ships `ADR-0002-b.md`, of which the repository holds no copy
- **THEN** the prompt lists `docs/adr/local/ADR-0001-a.md` with its title and `accepted`, and lists `docs/adr/platform/ADR-0002-b.md` among the ADRs to import

#### Scenario: Nothing held
- **WHEN** there is no `docs/adr/` and the tracks cannot be read
- **THEN** the prompt says that the repository holds no ADR and that no ADR is to import, and holds no line on decisions already covered

#### Scenario: Nothing to import
- **WHEN** the repository holds `docs/adr/local/ADR-0001-a.md` and its tracks would import no ADR
- **THEN** the line on decisions already covered follows the lists
