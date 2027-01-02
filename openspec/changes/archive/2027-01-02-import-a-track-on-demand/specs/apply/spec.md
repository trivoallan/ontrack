## MODIFIED Requirements

### Requirement: Importing new ADRs
For each `new` ADR, `apply` SHALL copy the track file to `docs/adr/<alias>/<file>`, byte for byte, creating the directory when needed. It SHALL NOT import an `available` ADR.

#### Scenario: New ADR imported
- **WHEN** track `platform` ships `SDR-0015.md` and the repository has no copy
- **THEN** `docs/adr/platform/SDR-0015.md` exists and is byte-identical to the track file

#### Scenario: Available ADR left out
- **WHEN** track `platform` is on-demand and ships `SDR-0001.md` as `accepted` and `SDR-0015.md` as `proposed`, and the repository has no copy of either
- **THEN** `apply` imports `SDR-0001.md` only, and exits with `0`
