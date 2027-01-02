## ADDED Requirements

### Requirement: Reason of an ADR shipped accepted
The line of a `new` ADR that an on-demand track ships with `status: accepted` SHALL end with ` (always imported: the track ships it accepted)`.

#### Scenario: The foundation of an on-demand track
- **WHEN** track `platform` is on-demand and ships `ADR-0001-record` as `accepted`, and the repository has no copy
- **THEN** the line is `  new           ADR-0001-record (always imported: the track ships it accepted)`

#### Scenario: A track that imports everything
- **WHEN** the same track has no entry under `ontrack.import`
- **THEN** the line is `  new           ADR-0001-record`

### Requirement: Import of one ADR offered
When the repository holds no ADR of a track that it does not import on demand, and the track ships several, `plan` SHALL write on standard error, in its text form, ``optional: `apply` imports every ADR of <alias>; `npx -p @trivoallan/ontrack ontrack add <alias> <adr>` imports one``. It SHALL write that line once per run: with several such tracks, `<alias>` SHALL be `a track` in the first place and `<track>` in the second.

#### Scenario: A track just installed
- **WHEN** the repository installs `platform`, which ships three ADRs, holds none, and `ontrack plan` runs
- **THEN** standard error holds ``optional: `apply` imports every ADR of platform; `npx -p @trivoallan/ontrack ontrack add platform <adr>` imports one``

#### Scenario: A track already imported
- **WHEN** the repository holds one ADR of `platform`, and a release ships two more
- **THEN** standard error does not hold the line
