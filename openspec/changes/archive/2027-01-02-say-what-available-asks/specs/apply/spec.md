## ADDED Requirements

### Requirement: Help on the ADRs imported
The help of `apply` SHALL say that, of a track imported on demand, it imports only the selected ADRs.

#### Scenario: Help of apply
- **WHEN** `ontrack apply --help` runs
- **THEN** standard output says that of a track imported on demand, only the selected ADRs are imported

### Requirement: Available ADRs left out of what remains
After a run that applied something, the `plan` output of what still needs a human SHALL NOT hold the line of "Meaning of available" (see `plan`).

#### Scenario: Something applied, something pending
- **WHEN** an on-demand track has one `new`, one `revised` and one `available` ADR, and `apply` runs
- **THEN** what remains holds the `revised` line, and no line says what `available` means
