## ADDED Requirements

### Requirement: An ADR a track ships and the repository does not hold
When the argument matches no ADR under `docs/adr/` and designates one that an installed track ships, in the forms `add` accepts, the error SHALL name the track and the `add` command that imports it, in place of a suggestion. When several do, it SHALL list their references and name `add <track> <adr>`.

#### Scenario: Available in an on-demand track
- **WHEN** on-demand track `platform` ships `ADR-0006-commits`, the repository holds no copy, and `ontrack review ADR-0006-commits` runs
- **THEN** standard error says that track `platform` ships it and names `npx -p @trivoallan/ontrack ontrack add platform ADR-0006-commits`, and the exit code is `1`

#### Scenario: Two tracks ship it
- **WHEN** tracks `one` and `two` both ship `ADR-0006-commits`, and the repository holds neither copy
- **THEN** standard error lists `one/ADR-0006-commits` and `two/ADR-0006-commits`, and names `add <track> <adr>`
